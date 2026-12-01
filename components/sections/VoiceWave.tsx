"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Link from "next/link";
import { actionList } from "@/lib/chat/matcher";
import type { ActionId } from "@/lib/chat/knowledge";
import { VoiceSession, type VState } from "@/lib/voice/session";

/* Cali voice assistant: hands-free, two-way. All speech logic lives in lib/voice/session.ts. */

const N = 56;
type Caption = { who: "you" | "cali" | "visitor"; text: string; live?: boolean } | null;

const LABEL: Record<VState, string> = {
  idle: "Ready", starting: "Starting", consent: "Needs your OK", greeting: "Speaking", listening: "Listening", processing: "Processing",
  speaking: "Speaking", sample: "Playing sample", paused: "Paused", ended: "Conversation ended", unavailable: "Unavailable",
};
/** which CSS colour state the waveform uses */
const WAVE: Record<VState, string> = {
  idle: "idle", starting: "requesting", consent: "requesting", greeting: "speaking", listening: "listening", processing: "processing",
  speaking: "speaking", sample: "speaking", paused: "idle", ended: "idle", unavailable: "unavailable",
};
const WHO = { you: "You", cali: "Cali", visitor: "Visitor" };

export default function VoiceWave() {
  const box = useRef<HTMLDivElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const heights = useRef<number[]>(Array(N).fill(0.2));
  const session = useRef<VoiceSession | null>(null);
  const live = useRef({ state: "idle" as VState, env: 0, px: 0.5, pe: 0 });

  const [state, setState] = useState<VState>("idle");
  const [note, setNote] = useState("");
  const [caption, setCaption] = useState<Caption>(null);
  const [actions, setActions] = useState<ActionId[]>([]);
  const [debug, setDebug] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => {
    setDebug(/[?&]voicedebug\b/.test(location.search));
    const s = new VoiceSession({
      state: (st, n) => { live.current.state = st; setState(st); setNote(n ?? ""); if (st === "starting") setCaption(null); },
      caption: (who, text, liveText) => setCaption({ who, text, live: liveText }),
      actions: setActions,
      log: (l) => setLog((p) => [...p.slice(-60), l]),
    });
    session.current = s;
    return () => { s.dispose(); session.current = null; };
  }, []);

  /* waveform: real microphone spectrum while listening, illustrative motion otherwise */
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const l = live.current;
    let pointerIn = false;
    const tick = (time: number) => {
      const s = session.current;
      const m = l.state;
      const speaking = m === "greeting" || m === "speaking" || m === "sample";
      l.env += ((speaking ? 1 : 0) - l.env) * 0.08;
      l.pe += ((pointerIn ? 1 : 0) - l.pe) * 0.1;
      if (s) s.pulse *= 0.9;
      const pulse = s?.pulse ?? 0;
      const d = s?.freq() ?? null;
      for (let i = 0; i < N; i++) {
        const x = i / (N - 1);
        const dist = Math.abs(i - (N - 1) / 2) / (N / 2);
        let t = 0.16 + 0.08 * Math.sin(time * 1.5 + i * 0.5);
        if (m === "unavailable") t = 0.07;
        else if (m === "ended" || m === "paused") t = 0.1 + 0.03 * Math.sin(time + i * 0.4);
        else if (m === "starting" || m === "consent") t = 0.14 + 0.07 * Math.sin(time * 2.2 + i * 0.35);
        else if (m === "listening") {
          // real amplitude when the analyser is running; a calm shimmer otherwise (e.g. Safari)
          const v = d ? d[Math.min(d.length - 1, 2 + Math.floor(dist * 56))] / 255 : 0;
          t = 0.1 + 0.05 * Math.sin(time * 1.4 + i * 0.5) + Math.pow(v, 0.85) * 1.0 * (1 - dist * 0.3);
        } else if (m === "processing") {
          const head = ((time * 0.9) % 1.4) - 0.2;
          t = 0.14 + 0.6 * Math.exp(-((x - head) ** 2) / 0.008) + 0.04 * Math.sin(time * 3 + i);
        } else if (speaking) {
          const wob = Math.abs(Math.sin(time * 6.5 + i * 0.45)) * Math.abs(Math.sin(time * 2.1 + i * 0.17));
          t = 0.14 + (0.25 + 0.55 * wob + 0.2 * pulse) * l.env * (1 - dist * 0.3);
        }
        if (reduce && !(m === "listening" && d)) t = 0.18 + Math.abs(Math.sin(i * 0.4)) * 0.2 * (speaking ? 1.6 : 1);
        t += Math.exp(-((x - l.px) ** 2) / 0.012) * 0.6 * l.pe;
        t = Math.min(1, Math.max(0.05, t));
        const h = (heights.current[i] += (t - heights.current[i]) * 0.35);
        const b = bars.current[i];
        if (b) b.style.transform = `scaleY(${h})`;
      }
    };
    const el = box.current!;
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); l.px = (e.clientX - r.left) / r.width; pointerIn = true; };
    const leave = () => { pointerIn = false; };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);

  const active = state === "starting" || state === "greeting" || state === "listening" || state === "processing" || state === "speaking";
  const sampling = state === "sample";
  const dots: [string, boolean][] = [["Listening", state === "listening"], ["Processing", state === "processing"], ["Speaking", state === "greeting" || state === "speaking" || sampling]];
  const isError = state === "unavailable" || state === "paused";

  return (
    <div className="p-5 text-[#f1ece5] sm:p-7">
      <div className="mb-4 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.16em]">
        <span className="flex items-center gap-2"><span className="relative flex h-2 w-2"><span className={`absolute inline-flex h-full w-full rounded-full bg-accent ${active || sampling ? "ping" : ""}`} /><span className="relative inline-flex h-2 w-2 rounded-full bg-accent" /></span>Cali voice assistant</span>
        <span className="text-[#f1ece5]/60" role="status" aria-live="polite">{LABEL[state]}</span>
      </div>

      <div ref={box} data-state={WAVE[state]} className="vw flex h-[150px] items-center gap-[3px] sm:h-[180px]" aria-hidden>
        {Array.from({ length: N }).map((_, i) => (<span key={i} ref={(e) => { bars.current[i] = e; }} className="block h-full flex-1 rounded-full" style={{ transform: "scaleY(0.2)", transformOrigin: "center" }} />))}
      </div>

      <div className="mt-3 flex justify-center gap-5 text-[10px] font-black uppercase tracking-[0.16em]" aria-hidden>
        {dots.map(([name, on]) => (
          <span key={name} className={`flex items-center gap-1.5 transition-colors ${on ? "text-accent" : "text-[#f1ece5]/35"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${on ? "bg-accent" : "bg-[#f1ece5]/30"}`} />{name}
          </span>
        ))}
      </div>

      <div className="mt-4 min-h-[92px] border-t border-[#f1ece5]/20 pt-4" aria-live="polite">
        {state === "consent" ? (
          <div className="text-[13px] leading-5 text-[#f1ece5]/80">
            <p>This browser has no on-device speech recognition. To turn your voice into text it would send your audio to the browser&apos;s own online speech service (Google for Chrome and Edge, Apple for Safari). Caliberont does not record or store it.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => session.current?.allowOnline()} className="btn !min-h-[40px] !border-[#f1ece5] !bg-[#f1ece5] !px-4 !text-[12px] !text-[#080808]">Allow and start</button>
              <button type="button" onClick={() => session.current?.declineOnline()} className="btn !min-h-[40px] !border-[#f1ece5]/50 !bg-transparent !px-4 !text-[12px] !text-[#f1ece5]">No thanks</button>
            </div>
          </div>
        ) : (
          <>
            {caption ? (
              <p className={`text-[15px] leading-6 ${caption.live ? "text-[#f1ece5]/70" : ""}`}>
                <b className={`mr-2 text-[11px] font-black uppercase tracking-[0.14em] ${caption.who === "cali" ? "text-accent" : "text-[#f1ece5]/60"}`}>{WHO[caption.who]}</b>{caption.text}
              </p>
            ) : state === "listening" ? (
              <p className="text-[15px] leading-6 text-[#f1ece5]/70">Go ahead, I&apos;m listening…</p>
            ) : (
              <p className="text-[14px] leading-6 text-[#f1ece5]/60">Click Start Conversation and just talk. Cali answers out loud and keeps listening until you end it.</p>
            )}
            {note && <p className={`mt-2 text-[13px] leading-5 ${isError ? "text-[#f1ece5]" : "text-[#f1ece5]/70"}`}>{note}</p>}
            {!!actions.length && (
              <div className="mt-2 flex flex-wrap gap-2">
                {actionList(actions).map((a) => (
                  <Link key={a.id} href={a.href} {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="rounded-full border border-[#f1ece5]/40 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.1em] text-[#f1ece5] hover:border-accent hover:text-accent">{a.label}</Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-3">
        {active ? (
          <button type="button" onClick={() => session.current?.end()} className="btn !min-h-[44px] !border-accent !bg-transparent !px-6 !text-[#f1ece5]">End Conversation</button>
        ) : state === "paused" ? (
          <>
            <button type="button" onClick={() => session.current?.resume()} className="btn !min-h-[44px] !border-[#f1ece5] !bg-[#f1ece5] !px-6 !text-[#080808]">Resume Conversation</button>
            <button type="button" onClick={() => session.current?.end()} className="btn !min-h-[44px] !border-[#f1ece5]/60 !bg-transparent !px-6 !text-[#f1ece5]">End</button>
          </>
        ) : state !== "consent" && (
          <button type="button" onClick={() => session.current?.start()} disabled={sampling} className="btn !min-h-[44px] !border-[#f1ece5] !bg-[#f1ece5] !px-6 !text-[#080808] disabled:opacity-40">Start Conversation</button>
        )}
        {!active && state !== "paused" && state !== "consent" && (
          sampling
            ? <button type="button" onClick={() => session.current?.end("Sample stopped")} className="btn !min-h-[44px] !border-accent !bg-transparent !px-6 !text-[#f1ece5]">Stop sample</button>
            : <button type="button" onClick={() => session.current?.playSample()} className="btn !min-h-[44px] !border-[#f1ece5]/60 !bg-transparent !px-6 !text-[#f1ece5]">Play sample</button>
        )}
      </div>

      {debug && (
        <pre className="mt-4 max-h-[200px] overflow-auto rounded-lg border border-[#f1ece5]/20 p-3 text-[10px] leading-4 text-[#f1ece5]/80" data-voice-log>{log.join("\n") || "voice diagnostics: waiting for events"}</pre>
      )}
    </div>
  );
}
