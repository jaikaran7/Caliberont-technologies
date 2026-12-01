import { respond, initialState, type ChatState } from "@/lib/chat/matcher";
import type { ActionId } from "@/lib/chat/knowledge";
import { toSpeech, pronounce, chooseVoice } from "./speech";

/**
 * Hands-free voice conversation with Cali.
 *
 *   IDLE -> STARTING -> (CONSENT) -> GREETING -> LISTENING -> PROCESSING -> SPEAKING -> LISTENING ...
 *
 * Native Web Speech API only (recognition + synthesis) plus the Web Audio API for the waveform.
 * Answers come from the existing rule-based Cali engine. Every real browser event and error code is
 * written to the diagnostic log (console "[cali-voice]", window.__caliVoiceLog, and the on-page panel
 * when the URL has ?voicedebug).
 */

export type VState =
  | "idle" | "starting" | "consent" | "greeting" | "listening" | "processing" | "speaking"
  | "sample" | "paused" | "ended" | "unavailable";

export interface VoiceUI {
  state(s: VState, note?: string): void;
  caption(who: "you" | "cali" | "visitor", text: string, live?: boolean): void;
  actions(a: ActionId[]): void;
  log(line: string): void;
}

const LANG = "en-US";
const GREETING = "Hi, I'm Cali. How can I help you today?";
const NUDGE = "I'm still here. Ask me about our services, SchoolKit or how to start a project.";
const BYE = "Goodbye, and thanks for stopping by.";
const TIMEOUT_BYE = "I'll stop listening now. Click Start Conversation any time.";
const END_RE = /\b(stop (listening|talking|the conversation)|end (the )?(conversation|call|chat)|hang up|that is all|that's all|goodbye|bye bye|bye)\b/i;

export const SAMPLE: { who: "visitor" | "cali"; text: string }[] = [
  { who: "visitor", text: "Hi, what does Caliberont do?" },
  { who: "cali", text: "We build mobile applications, ERP systems, SaaS platforms and intelligent business automation solutions." },
  { who: "visitor", text: "Can you develop an ERP for my business?" },
  { who: "cali", text: "Yes. We develop custom ERP solutions based on your business workflows, operational requirements and integrations." },
  { who: "visitor", text: "How do I get started?" },
  { who: "cali", text: "Share your requirements with our team, and we can discuss the right solution for your business." },
];

/* eslint-disable @typescript-eslint/no-explicit-any */
const getSR = (): any => (typeof window === "undefined" ? null : (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null);
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Safari / iOS: a parallel getUserMedia stream interferes with SpeechRecognition, so skip the analyser there. */
const isWebKit = () => typeof navigator !== "undefined" && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (/^((?!chrome|chromium|android|edg|crios|fxios).)*safari/i.test(navigator.userAgent)));

export function environment() {
  const w = typeof window === "undefined" ? undefined : window;
  return {
    secure: !!w && w.isSecureContext,
    recognition: !!getSR(),
    synthesis: !!w && "speechSynthesis" in w,
    getUserMedia: typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia,
  };
}

export class VoiceSession {
  state: VState = "idle";
  /** latest speech-synthesis word boundary impulse, decayed by the waveform loop */
  pulse = 0;

  private gen = 0;
  private chat: ChatState = initialState();
  private rec: any = null;
  private stream: MediaStream | null = null;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private bins: Uint8Array | null = null;
  private engine: "local" | "online" | null = null;
  private consent = false;
  private hadListen = false;
  private silent = 0;
  private netRetries = 0;
  private startRetries = 0;
  private lines: string[] = [];
  private ui: VoiceUI | null;

  constructor(ui: VoiceUI) { this.ui = ui; }

  /* ------------------------------ diagnostics ------------------------------ */
  log(msg: string) {
    const line = `${(performance.now() / 1000).toFixed(2)}s ${msg}`;
    this.lines.push(line);
    if (this.lines.length > 300) this.lines.shift();
    if (/[?&]voicedebug\b/.test(location.search)) (window as any).__caliVoiceLog = this.lines;
    if (/[?&]voicedebug\b/.test(location.search)) console.debug("[cali-voice]", msg);
    this.ui?.log(line);
  }
  private set(s: VState, note?: string) {
    this.state = s;
    this.log(`STATE ${s}${note ? ` (${note})` : ""}`);
    this.ui?.state(s, note);
  }

  /** Real analyser data for the waveform; null when the microphone is not being analysed. */
  freq(): Uint8Array | null {
    if (!this.analyser || !this.bins || this.state !== "listening") return null;
    this.analyser.getByteFrequencyData(this.bins);
    return this.bins;
  }

  /* ------------------------------ public controls ------------------------------ */
  /** Must be called directly from a click handler. */
  start() {
    const g = this.cancelAll();
    this.chat = initialState(); this.silent = 0; this.hadListen = false; this.netRetries = 0; this.startRetries = 0; this.caliVoice = null;
    this.ui?.actions([]);
    this.prime();
    this.set("starting", "checking speech engine");
    void this.boot(g);
  }

  end(note = "Conversation ended") {
    this.cancelAll();
    this.releaseMic();
    this.set("ended", note);
  }

  /** Needs a click: browsers may refuse to start the microphone or audio without a user gesture. */
  resume() {
    const g = this.cancelAll();
    this.silent = 0; this.netRetries = 0; this.startRetries = 0;
    this.prime();
    this.set("starting", "resuming");
    void (async () => {
      if (!this.stream && !isWebKit() && !(await this.openMic(g))) return;
      this.listen(g);
    })();
  }

  allowOnline() {
    this.consent = true; this.engine = "online";
    this.log("consent: visitor allowed browser online speech recognition");
    const g = this.cancelAll();
    this.prime();
    this.set("starting", "online recognition allowed");
    void this.proceed(g);
  }

  declineOnline() { this.log("consent: declined"); this.end("Voice needs speech recognition. Play the sample instead."); }

  async playSample() {
    const g = this.cancelAll();
    this.releaseMic();
    this.prime();
    this.ui?.actions([]);
    this.set("sample");
    for (const s of SAMPLE) {
      if (g !== this.gen) return;
      this.ui?.caption(s.who === "cali" ? "cali" : "visitor", s.text);
      const why = await this.speak(s.text, g, s.who);
      if (g !== this.gen) return;
      if (why) { this.log(`sample tts problem: ${why}`); await wait(Math.min(5000, 600 + s.text.length * 45)); }
      await wait(450);
    }
    if (g !== this.gen) return;
    this.set("idle", "Sample finished. Click Start Conversation to talk to Cali.");
  }

  dispose() {
    this.ui = null;
    this.cancelAll();
    this.releaseMic();
  }

  /* ------------------------------ startup ------------------------------ */
  private async boot(g: number) {
    const env = environment();
    this.log(`env secure=${env.secure} recognition=${env.recognition} synthesis=${env.synthesis} getUserMedia=${env.getUserMedia} voices=${env.synthesis ? speechSynthesis.getVoices().length : 0} ua=${navigator.userAgent}`);
    if (!env.secure) return this.fail("Voice needs a secure (https) page. This page is not in a secure context.");
    if (!env.recognition) return this.fail("This browser has no speech recognition. Use Chrome, Edge or Safari, or play the sample.");
    if (!env.synthesis) return this.fail("This browser cannot speak aloud (no speech synthesis).");
    if (this.engine === null && !(await this.chooseEngine(g))) return;
    if (g !== this.gen) return;
    await this.proceed(g);
  }

  /** On-device first. Online recognition only after explicit consent. Returns false while waiting for consent. */
  private async chooseEngine(g: number): Promise<boolean> {
    const SR = getSR();
    if ("processLocally" in SR.prototype && typeof SR.available === "function") {
      let a = "unavailable";
      try { a = await SR.available({ langs: [LANG], processLocally: true }); } catch (e: any) { this.log(`SpeechRecognition.available threw ${e?.name}: ${e?.message}`); }
      this.log(`SpeechRecognition.available(${LANG}, onDevice) -> ${a}`);
      // a language pack that is not already installed is never downloaded: fall through to online recognition (with consent)
      if (g !== this.gen) return false;
      if (a === "available") { this.engine = "local"; return true; }
    } else this.log("on-device recognition is not offered by this browser");
    if (this.consent) { this.engine = "online"; return true; }
    this.set("consent");
    return false;
  }

  private async proceed(g: number) {
    if (!isWebKit()) { if (!(await this.openMic(g))) return; } else this.log("WebKit: skipping parallel microphone analyser (it conflicts with recognition)");
    if (g !== this.gen) return;
    await this.voicesReady(); // choose the voice once, so Cali sounds the same all conversation
    if (g !== this.gen) return;
    this.set("greeting");
    this.ui?.caption("cali", GREETING);
    const why = await this.speak(GREETING, g);
    if (g !== this.gen) return;
    if (why && this.ttsBlocked(why)) return;
    this.listen(g);
  }

  private async openMic(g: number): Promise<boolean> {
    if (!navigator.mediaDevices?.getUserMedia) { this.log("no getUserMedia: recognition only"); return true; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (g !== this.gen) { s.getTracks().forEach((t) => t.stop()); return false; }
      this.stream = s;
      const t = s.getAudioTracks()[0];
      this.log(`getUserMedia ok: "${t?.label}" ${JSON.stringify(t?.getSettings?.() ?? {})}`);
      try {
        const AC = window.AudioContext || (window as any).webkitAudioContext;
        const c: AudioContext = new AC();
        await c.resume();
        const a = c.createAnalyser(); a.fftSize = 256; a.smoothingTimeConstant = 0.6;
        c.createMediaStreamSource(s).connect(a);
        this.ctx = c; this.analyser = a; this.bins = new Uint8Array(a.frequencyBinCount);
        this.log(`AudioContext ${c.state}, analyser ready`);
      } catch (e: any) { this.log(`analyser unavailable: ${e?.name}: ${e?.message}`); }
      return true;
    } catch (e: any) {
      if (g !== this.gen) return false;
      this.log(`getUserMedia FAILED ${e?.name}: ${e?.message}`);
      this.fail(e?.name === "NotFoundError" ? "No microphone was found on this device."
        : e?.name === "NotReadableError" ? "The microphone is in use by another app."
        : `Microphone access was blocked (${e?.name}). Allow it in the browser's site settings, then click Start Conversation.`);
      return false;
    }
  }

  /* ------------------------------ listening ------------------------------ */
  private listen(g: number) {
    if (g !== this.gen) return;
    const SR = getSR();
    this.killRec();
    const rec = new SR();
    this.rec = rec;
    rec.lang = LANG; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    if (this.engine === "local") rec.processLocally = true;

    let finalText = "", partial = "", err = "", started = false, closed = false, peak = 0;
    const meter = setInterval(() => { const d = this.freq(); if (d) { let m = 0; for (let i = 0; i < d.length; i++) if (d[i] > m) m = d[i]; if (m > peak) peak = m; } }, 100);
    const watchdog = setTimeout(() => { if (!started) { this.log("rec: no 'start' event within 4s, aborting"); err = "no-start"; try { rec.abort(); } catch { /* */ } done(); } }, 4000);

    const done = () => {
      if (closed) return;
      closed = true; clearInterval(meter); clearTimeout(watchdog);
      if (this.rec === rec) this.rec = null;
      this.log(`rec finished: text="${(finalText || partial).trim()}" error="${err}" micPeak=${peak}/255`);
      if (g !== this.gen) return;
      void this.afterListen(g, (finalText || partial).trim(), err, started);
    };
    const note = (n: string) => () => this.log(`rec ${n}`);
    rec.onstart = () => { started = true; this.log("rec start"); this.set("listening"); };
    rec.onaudiostart = note("audiostart"); rec.onsoundstart = note("soundstart"); rec.onspeechstart = note("speechstart");
    rec.onspeechend = note("speechend"); rec.onsoundend = note("soundend"); rec.onaudioend = note("audioend"); rec.onnomatch = note("nomatch");
    rec.onresult = (e: any) => {
      let p = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) { finalText += r[0].transcript; this.log(`rec FINAL "${r[0].transcript}" conf=${(r[0].confidence ?? 0).toFixed(2)}`); }
        else p += r[0].transcript;
      }
      partial = p;
      this.ui?.caption("you", (finalText + p).trim(), true);
    };
    rec.onerror = (e: any) => { err = e.error || "unknown"; this.log(`rec ERROR ${err}${e.message ? ` — ${e.message}` : ""}`); };
    rec.onend = () => { this.log("rec end"); done(); };

    try { rec.start(); this.log(`rec.start() (${this.engine})`); }
    catch (e: any) {
      clearInterval(meter); clearTimeout(watchdog); closed = true;
      this.log(`rec.start() threw ${e?.name}: ${e?.message}`);
      if (++this.startRetries <= 3) setTimeout(() => this.listen(g), 400);
      else this.pause("The browser would not start listening. Click Resume Conversation.");
    }
  }

  private async afterListen(g: number, text: string, err: string, started: boolean) {
    if (text) { this.silent = 0; this.netRetries = 0; this.startRetries = 0; this.hadListen = true; await this.turn(text, g); return; }
    switch (err) {
      case "not-allowed": case "service-not-allowed":
        if (!this.hadListen && !started) return this.fail(`Speech recognition was blocked (${err}). Allow microphone access for this site, or this browser is refusing its speech service.`);
        return this.pause(`The browser stopped listening (${err}). Click Resume Conversation.`);
      case "audio-capture": return this.fail("No microphone is available to the speech engine (audio-capture).");
      case "network":
        if (++this.netRetries <= 2) { this.log(`network error, retry ${this.netRetries}/2`); await wait(900); return this.listen(g); }
        return this.pause("The browser's online speech service could not be reached (network). Chromium builds without Google speech access show this; try Chrome or Edge, or play the sample.");
      case "language-not-supported":
        if (this.engine === "local") { this.engine = null; this.log("on-device language unsupported; asking for online consent"); this.set("consent"); return; }
        return this.fail("This browser does not support English speech recognition (language-not-supported).");
      case "aborted": if (g === this.gen) { this.log("recognition aborted by the browser"); } break;
    }
    // silence, no-speech, or an empty result: bounded retries
    this.silent++;
    this.log(`silent turn ${this.silent}/4`);
    if (this.silent >= 4) { await this.say(TIMEOUT_BYE, g); if (g === this.gen) this.end("Ended after a period of silence"); return; }
    if (this.silent === 2) { await this.say(NUDGE, g); if (g !== this.gen) return; }
    await wait(250);
    this.listen(g);
  }

  /* ------------------------------ answering ------------------------------ */
  private async turn(text: string, g: number) {
    this.set("processing");
    this.ui?.caption("you", text);
    this.ui?.actions([]);
    await wait(150);
    if (g !== this.gen) return;
    let reply: string, ended = false, actions: ActionId[] = [];
    if (END_RE.test(text) && text.split(/\s+/).length <= 6) { reply = BYE; ended = true; this.log("voice command: end conversation"); }
    else {
      const r = respond(text, this.chat);
      this.chat = r.state;
      reply = toSpeech(r.text); actions = r.actions; ended = r.intentId === "bye" || r.intentId === "gn";
      this.log(`engine: kind=${r.kind} intent=${r.intentId ?? "-"} conf=${r.confidence.toFixed(2)}`);
    }
    this.ui?.caption("cali", reply);
    this.ui?.actions(actions);
    this.set("speaking");
    const why = await this.speak(reply, g);
    if (g !== this.gen) return;
    if (why && this.ttsBlocked(why)) return;
    if (ended) { this.end("Conversation ended"); return; }
    await wait(150); // let the audio device settle before the microphone restarts
    this.listen(g);
  }

  private async say(text: string, g: number) {
    this.set("speaking");
    this.ui?.caption("cali", text);
    const why = await this.speak(text, g);
    if (g === this.gen && why) this.ttsBlocked(why);
  }

  /* ------------------------------ speech synthesis ------------------------------ */
  private caliVoice: SpeechSynthesisVoice | null = null;
  /** Chrome fills the voice list asynchronously; wait briefly so the first sentence already uses the final voice. */
  private voicesReady(): Promise<void> {
    return new Promise((resolve) => {
      if (speechSynthesis.getVoices().length) return resolve();
      const done = () => { speechSynthesis.removeEventListener("voiceschanged", done); clearTimeout(t); resolve(); };
      const t = setTimeout(done, 1500);
      speechSynthesis.addEventListener("voiceschanged", done);
    });
  }
  /** Chosen once per conversation so Cali sounds the same in every turn. */
  private pickVoice(who: "cali" | "visitor"): SpeechSynthesisVoice | null {
    const all = speechSynthesis.getVoices();
    if (!this.caliVoice) this.caliVoice = chooseVoice(all, "cali");
    if (who === "cali") return this.caliVoice;
    return chooseVoice(all, "visitor", this.caliVoice) ?? this.caliVoice;
  }

  /** Prime audio inside the click gesture so later (async) speech is allowed by autoplay rules. */
  private prime() {
    try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); this.log("audio primed in user gesture"); } catch (e: any) { this.log(`prime failed ${e?.message}`); }
  }

  /** Resolves null when everything was spoken, "cancelled" when superseded, otherwise a reason string. */
  private speak(text: string, g: number, who: "cali" | "visitor" = "cali"): Promise<string | null> {
    return new Promise((resolve) => {
      const synth = speechSynthesis;
      const parts = pronounce(text).match(/[^.!?]+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [pronounce(text)];
      const voice = this.pickVoice(who);
      this.log(`tts voice=${voice ? `${voice.name} (${voice.lang}, ${voice.localService ? "local" : "network"})` : "browser default"} parts=${parts.length}`);
      let i = 0, done = false, timer: ReturnType<typeof setTimeout>;
      const finish = (why: string | null) => { if (done) return; done = true; clearTimeout(timer); resolve(why); };
      const next = () => {
        if (g !== this.gen) return finish("cancelled");
        if (i >= parts.length) return finish(null);
        const part = parts[i++];
        const u = new SpeechSynthesisUtterance(part);
        if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = LANG;
        u.pitch = who === "cali" ? 1.02 : 0.85; u.rate = 1.05;
        u.onstart = () => { this.log(`tts start "${part.slice(0, 40)}"`); clearTimeout(timer); timer = setTimeout(() => finish("tts never ended"), 8000 + part.length * 160); };
        u.onboundary = () => { this.pulse = 1; };
        u.onend = () => { this.log("tts end"); setTimeout(next, 50); };
        u.onerror = (e: any) => { this.log(`tts ERROR ${e.error}`); finish(g !== this.gen ? "cancelled" : `tts error: ${e.error}`); };
        timer = setTimeout(() => { this.log("tts: no start event within 4s"); finish("tts did not start (audio blocked or no voice)"); }, 4000);
        if (synth.paused) synth.resume();
        synth.speak(u);
      };
      if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(next, 120); } else next();
    });
  }

  /** A browser restriction stopped audio: ask for a click instead of failing silently. Returns true when the loop must stop. */
  private ttsBlocked(why: string): boolean {
    if (why === "cancelled") return true;
    this.log(`speech problem: ${why}`);
    if (/not-allowed/.test(why)) { this.pause("The browser blocked audio. Click Resume Conversation to let Cali speak."); return true; }
    this.ui?.state(this.state, `Cali's voice could not play (${why}). Captions are still shown.`);
    return false;
  }

  /* ------------------------------ teardown ------------------------------ */
  private pause(note: string) { this.cancelAll(); this.set("paused", note); }
  private fail(note: string) { this.cancelAll(); this.releaseMic(); this.set("unavailable", note); }

  private killRec() {
    const r = this.rec; this.rec = null;
    if (!r) return;
    r.onstart = r.onresult = r.onerror = r.onend = r.onaudiostart = r.onsoundstart = r.onspeechstart = r.onspeechend = r.onsoundend = r.onaudioend = r.onnomatch = null;
    try { r.abort(); } catch { /* ignore */ }
  }

  /** Invalidate every in-flight async step, stop recognition and speech. Returns the new generation id. */
  private cancelAll(): number {
    this.gen++;
    this.killRec();
    try { speechSynthesis.cancel(); } catch { /* ignore */ }
    return this.gen;
  }

  private releaseMic() {
    if (this.stream || this.ctx) this.log("microphone released");
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null; this.analyser = null; this.bins = null;
    this.ctx?.close().catch(() => {});
    this.ctx = null;
  }
}
