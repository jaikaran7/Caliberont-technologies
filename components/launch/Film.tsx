"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { LOGO_PATH, LOGO_VIEWBOX } from "@/lib/logo";
import type { LaunchSound } from "@/lib/launch/sound";

// Generic timeline engine. All personal copy, timings and media arrive at runtime from the private,
// cookie-gated media API; nothing of the surprise is in this bundle.

export type Item = {
  k: string; level?: string; at: number; until: number; t?: string; fx?: string; style?: string; accent?: string; pos?: string;
  src?: string; ar?: number; flat?: boolean; alt?: string; lines?: string[]; step?: number; freezeAt?: number; title?: string; members?: { name: string; role: string }[];
};
export type Cues = {
  fadeStart: number; fadeSec: number;                       // act-one music fades out: the fake ending
  tape: number; scratch: number; glitch: number; impact: number; // the interruption
  act2: number;                                             // second track starts (its own hit lands on `impact`)
  logo: number;                                             // logo reveal = the moment the backend is asked to go live
  burst: number;                                            // "We're officially live": needs the backend's confirmation
};
export type Script = { musicGain: number; musicGain2: number; leaveAt: number; fadeOutSec: number; credit?: string; cues: Cues; items: Item[] };
export type Media = { imgs: Record<string, string>; clipUrl: string | null };

const EXIT = 0.8; // seconds an item stays mounted while it fades out

function Words({ text, accent }: { text: string; accent?: string }) {
  const i = accent ? text.indexOf(accent) : -1;
  const segs: [string, boolean][] = i < 0 ? [[text, false]] : [[text.slice(0, i), false], [accent!, true], [text.slice(i + accent!.length), false]];
  let n = 0;
  return (
    <>
      {segs.map(([s, acc], si) =>
        s.split(/(\s+)/).map((w, wi) => (/^\s+$/.test(w) || w === "" ? w : (
          <span key={`${si}-${wi}`} className={`lx-w ${acc ? "text-accent" : ""}`} style={{ animationDelay: `${(0.25 + n++ * 0.11).toFixed(2)}s` }}>{w}</span>
        )))
      )}
    </>
  );
}

function Rich({ text, accent }: { text: string; accent?: string }) {
  const i = accent ? text.indexOf(accent) : -1;
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<span className="text-accent">{accent}</span>{text.slice(i + accent!.length)}</>;
}

function Mark({ className }: { className?: string }) {
  return <svg viewBox={LOGO_VIEWBOX} className={className} aria-hidden><path d={LOGO_PATH} pathLength={1} className="lx-mark" /></svg>;
}

/** Subtle film grain: noise canvas, refreshed ~12fps. */
function Grain() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext("2d")!; c.width = c.height = 360;
    const img = ctx.createImageData(360, 360);
    const draw = () => { for (let i = 0; i < img.data.length; i += 4) { const v = (Math.random() * 255) | 0; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; } ctx.putImageData(img, 0, 0); };
    draw(); const id = setInterval(draw, 85); return () => clearInterval(id);
  }, []);
  return <canvas ref={ref} className="lx-grain" aria-hidden />;
}

/** Ambient dust always; particles gather during the logo reveal; restrained confetti on the burst. */
function Stage({ mode }: { mode: "ambient" | "gather" | "burst" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = (cv.width = innerWidth * dpr), H = (cv.height = innerHeight * dpr);
    const cx = W / 2, cy = H / 2;
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const count = mode === "ambient" ? 45 : 110;
    const dots = Array.from({ length: count }, () => {
      const a = rnd(0, 6.283), r = mode === "ambient" ? rnd(0, Math.max(W, H)) : rnd(Math.max(W, H) * 0.25, Math.max(W, H) * 0.6);
      return { x: mode === "ambient" ? rnd(0, W) : cx + Math.cos(a) * r, y: mode === "ambient" ? rnd(0, H) : cy + Math.sin(a) * r, a, r: rnd(0.7, 2) * dpr, v: rnd(0.012, 0.03) };
    });
    const cols = ["#f1ece5", "#f1ece5", "#708aff", "#ffffff"];
    const conf = mode === "burst" && !reduce ? Array.from({ length: 70 }, () => ({
      x: cx + rnd(-90, 90) * dpr, y: cy + rnd(-30, 30) * dpr, vx: rnd(-7, 7) * dpr, vy: rnd(-12, -3) * dpr,
      w: rnd(5, 9) * dpr, h: rnd(2, 4) * dpr, rot: rnd(0, 6.28), vr: rnd(-0.2, 0.2), c: cols[(Math.random() * cols.length) | 0], life: 1,
    })) : [];
    let raf = 0; const t0 = performance.now();
    const loop = (t: number) => {
      const el = (t - t0) / 1000; ctx.clearRect(0, 0, W, H);
      for (const p of dots) {
        if (mode === "gather") { p.x += (cx - p.x) * p.v; p.y += (cy - p.y) * p.v; }
        else if (mode === "burst") { p.x += Math.cos(p.a) * 0.15 * dpr; p.y += Math.sin(p.a) * 0.15 * dpr; }
        else { p.y -= 0.1 * dpr; if (p.y < 0) p.y = H; }
        const d = Math.hypot(p.x - cx, p.y - cy);
        ctx.globalAlpha = mode === "ambient" ? 0.22 : mode === "burst" ? Math.max(0.12, 0.55 - el * 0.05) : Math.min(0.85, d / (140 * dpr));
        ctx.fillStyle = "#f1ece5"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      for (const c of conf) {
        c.vy += 0.2 * dpr; c.vx *= 0.99; c.x += c.vx; c.y += c.vy; c.rot += c.vr; c.life -= 0.006;
        if (c.life <= 0) continue;
        ctx.save(); ctx.globalAlpha = Math.max(0, c.life); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillStyle = c.c; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [mode]);
  return <canvas ref={ref} className="lx-stage" aria-hidden />;
}

/** The original hostel clip, untouched: plays, eases to slow motion, then holds on a freeze-frame. */
function Clip({ src, freezeAt }: { src: string; freezeAt: number }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => { const el = v.current; if (el) { el.muted = true; void el.play().catch(() => {}); } }, []);
  const onTime = () => {
    const el = v.current; if (!el) return;
    if (el.currentTime >= freezeAt) { el.pause(); return; }
    el.playbackRate = el.currentTime > freezeAt - 0.9 ? 0.35 : 1;
  };
  return (
    <div className="lx-clip-wrap">
      <div className="lx-clip">
        <video ref={v} src={src} muted playsInline preload="auto" onTimeUpdate={onTime} onEnded={() => v.current?.pause()} />
        <span className="lx-clip-tone" aria-hidden />
      </div>
    </div>
  );
}


const HTML_SRC = `<!DOCTYPE html>
<html>
  <head>
    <title>My first page</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Hello, World!</h1>
    <p>Our very first website.</p>
  </body>
</html>`;
const CSS_SRC = `body {
  background: #0b0b0b;
  text-align: center;
  font-family: sans-serif;
}

h1 {
  color: #708aff;
  font-size: 44px;
}

p {
  color: #f1ece5;
}`;

/** Tiny syntax colouring for the typed source. */
function hl(src: string, lang: "html" | "css"): ReactNode[] {
  const out: ReactNode[] = [];
  const re = lang === "html" ? /(<\/?[a-zA-Z!][^>\s]*|>)|("[^"]*"?)|([a-z-]+)(?==)/g : /([a-z-]+)(?=\s*:)|(#[0-9a-fA-F]{3,6}|\d+px)|([a-z][a-z0-9]*)(?=\s*\{)/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(src.slice(last, m.index));
    const cls = lang === "html" ? (m[1] ? "c-tag" : m[2] ? "c-str" : "c-attr") : (m[1] ? "c-attr" : m[2] ? "c-str" : "c-tag");
    out.push(<span key={k++} className={cls}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  out.push(src.slice(last));
  return out;
}

/** "Our first lines of code": HTML typed, a plain Hello World appears, CSS typed and the page restyles itself. */
function CodeWin() {
  const [r, setR] = useState(0);
  useEffect(() => {
    const t0 = performance.now(); const id = setInterval(() => setR((performance.now() - t0) / 1000), 50);
    return () => clearInterval(id);
  }, []);
  const CPS = 30, H0 = 0.9, C0 = 9.6;
  const hN = Math.max(0, Math.min(HTML_SRC.length, Math.floor((r - H0) * CPS)));
  const cN = Math.max(0, Math.min(CSS_SRC.length, Math.floor((r - C0) * CPS)));
  const onCss = r >= C0 - 0.5;
  const typed = onCss ? CSS_SRC.slice(0, cN) : HTML_SRC.slice(0, hN);
  const lang = onCss ? "css" : "html";
  const lines = typed.split("\n");
  const htmlDone = hN >= HTML_SRC.length;
  const has = (needle: string) => CSS_SRC.slice(0, cN).includes(needle);
  const pv: CSSProperties = {
    background: has("#0b0b0b;") ? "#0b0b0b" : "#fff", textAlign: has("center;") ? "center" : "left", fontFamily: has("sans-serif;") ? "var(--font-sans), system-ui, sans-serif" : "Times New Roman, serif",
    color: has("#f1ece5;") ? "#f1ece5" : "#000",
  };
  const h1: CSSProperties = { color: has("#708aff;") ? "#708aff" : "inherit", fontSize: has("44px;") ? 40 : 30, margin: "0 0 .35em", fontWeight: has("sans-serif;") ? 700 : 700 };
  return (
    <div className="lx-codewin">
      <div className="lx-code-pane">
        <div className="lx-code-bar"><i /><i /><i /><span className={!onCss ? "on" : ""}>index.html</span><span className={onCss ? "on" : ""}>style.css</span></div>
        <pre className="lx-code-src">
          {lines.map((ln, i) => (<div key={i} className="lx-code-line"><b>{i + 1}</b><code>{hl(ln, lang)}{i === lines.length - 1 && <em className="lx-caret" />}</code></div>))}
        </pre>
      </div>
      {htmlDone && (
        <div className="lx-code-pane lx-pv">
          <div className="lx-code-bar"><i /><i /><i /><span className="url">localhost / index.html</span></div>
          <div className="lx-pv-page" style={pv}>
            <h1 style={h1}>Hello, World!</h1>
            <p style={{ margin: 0, fontSize: 16 }}>Our very first website.</p>
          </div>
        </div>
      )}
    </div>
  );
}

type Live = "idle" | "pending" | "ok" | "failed";
const LEAD = 0.6;           // seconds of look-ahead used to schedule sounds on the audio clock
const LIVE_TIMEOUT = 15;    // how long the film will hold for the backend before giving up (site stays locked)

export default function Film({ script, media, sound, muted, onToggleMute, onActivate, onDone, startAt = 0 }: {
  script: Script; media: Media; sound: LaunchSound; muted: boolean; onToggleMute: () => void;
  onActivate: () => Promise<{ ok: boolean; redirect?: string }>; onDone: (redirect?: string) => void; startAt?: number;
}) {
  const [act, setAct] = useState<Record<number, 1 | 2>>({}); // 1 = visible, 2 = leaving
  const [mode, setMode] = useState<"ambient" | "gather" | "burst">("ambient");
  const [out, setOut] = useState(false);
  const [tap, setTap] = useState(false);
  const [live, setLive] = useState<Live>("idle");
  const t0 = useRef(0);
  const stall = useRef(0);
  const leaving = useRef(false);
  const liveRef = useRef<Live>("idle");
  const redirect = useRef<string | undefined>(undefined);
  const fired = useRef<Record<string, boolean>>({});
  const lastKey = useRef("");
  const items = script.items;
  const c = script.cues;

  const setLiveState = (v: Live) => { liveRef.current = v; setLive(v); };

  const leave = useCallback((to?: string) => {
    if (leaving.current) return; leaving.current = true;
    sound.fadeMusic(script.fadeOutSec, 2); setOut(true);
    setTimeout(() => onDone(to), script.fadeOutSec * 1000 + 300);
  }, [onDone, script.fadeOutSec, sound]);

  useEffect(() => {
    t0.current = performance.now();
    const ctime = () => (performance.now() - t0.current) / 1000 + startAt - stall.current;
    // Music 1 plays from the start (or from the rehearsal fast-forward point); music 2 is cued on the audio clock.
    let started = sound.running;
    if (started && startAt >= c.act2) { fired.current.act2 = true; sound.playMusic(startAt - c.act2, script.musicGain2, 2); }
    else if (started && startAt < c.fadeStart) sound.playMusic(startAt, script.musicGain, 1);
    if (!started) setTap(true); // autoplay blocked: offer a tap, music then joins in sync
    let raf = 0, stallFrom = 0;
    const once = (key: string, at: number, t: number, fn: (delay: number) => void) => {
      if (fired.current[key] || t < at - LEAD) return;
      fired.current[key] = true;
      if (t > at + 0.5) return; // fast-forwarded past it
      fn(Math.max(0, at - t));
    };
    const loop = () => {
      let t = ctime();
      // The reveal of "live" waits for the server's confirmation. Time stands still until it arrives.
      const liveAt = c.burst;
      if (t >= liveAt && liveRef.current !== "ok") {
        if (!stallFrom) stallFrom = performance.now();
        if (liveRef.current === "failed" || performance.now() - stallFrom > LIVE_TIMEOUT * 1000) { if (liveRef.current !== "failed") setLiveState("failed"); }
        stall.current = (performance.now() - t0.current) / 1000 + startAt - liveAt + 0.0001; // freeze the clock just before the reveal
        t = liveAt - 0.0001;
      } else if (stallFrom) stallFrom = 0;
      const next: Record<number, 1 | 2> = {};
      items.forEach((it, i) => {
        if (it.pos === "live" || it.k === "live") { if (liveRef.current !== "ok") return; } // never shown before confirmation
        if (t >= it.at && t < it.until) next[i] = 1; else if (t >= it.until && t < it.until + EXIT) next[i] = 2;
      });
      const key = Object.entries(next).map(([i, st]) => `${i}:${st}`).join(",");
      if (key !== lastKey.current) { lastKey.current = key; setAct(next); }
      setMode(t >= c.burst ? "burst" : t >= c.logo - 2.2 ? "gather" : "ambient");

      // ---- sound cues (scheduled slightly ahead on the audio clock so they land exactly on the picture) ----
      once("fade1", c.fadeStart, t, (d) => sound.fadeMusic(c.fadeSec, 1, d));
      once("tape", c.tape, t, (d) => sound.tapeStop(d));
      once("scratch", c.scratch, t, (d) => sound.scratch(d));
      once("glitch", c.glitch, t, (d) => sound.glitch(d));
      once("boom", c.impact, t, (d) => sound.boom(d));
      once("act2", c.act2, t, (d) => sound.playMusic(Math.max(0, t - c.act2 + d), script.musicGain2, 2, d));
      once("shimmer", c.logo + 0.3, t, (d) => sound.shimmer());
      once("burst", c.burst, t, () => sound.impact());
      // ---- the one moment the website goes live: asked of the backend at the logo reveal ----
      if (!fired.current.activate && t >= c.logo) {
        fired.current.activate = true; setLiveState("pending");
        onActivate().then((r) => { if (r.ok) { redirect.current = r.redirect; setLiveState("ok"); } else setLiveState("failed"); });
      }
      if (t >= script.leaveAt && liveRef.current === "ok") leave(redirect.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (live === "failed") { sound.fadeMusic(2, 2); sound.fadeMusic(2, 1); } }, [live, sound]);

  const enableSound = async () => {
    if (await sound.resume()) {
      const t = (performance.now() - t0.current) / 1000 + startAt - stall.current;
      if (t < c.fadeStart) sound.playMusic(t, script.musicGain, 1);
      else if (t >= c.act2) sound.playMusic(t - c.act2, script.musicGain2, 2);
      setTap(false);
    }
  };

  const cls = (i: number, base: string) => `${base} ${act[i] === 2 ? "lx-leave" : "lx-enter"}`;
  const body = (it: Item): ReactNode => it.fx === "rise" || it.fx === "blur" || it.fx === "reveal" ? <Words text={it.t!} accent={it.accent} /> : <Rich text={it.t!} accent={it.accent} />;
  const textEl = (it: Item, i: number) => <p key={i} className={cls(i, `lx-t lx-${it.style} lx-fx-${it.fx}`)} data-text={it.t}>{body(it)}</p>;
  const vis = (pred: (it: Item) => boolean) => items.map((it, i) => ({ it, i })).filter(({ it, i }) => act[i] && pred(it));

  const photos = vis((it) => it.k === "photo");
  const code = vis((it) => it.k === "code")[0];
  const clip = vis((it) => it.k === "clip")[0];
  const logo = vis((it) => it.k === "logo")[0];
  const team = vis((it) => it.k === "team")[0];
  const liveItem = vis((it) => it.k === "live")[0];
  const warm = vis((it) => it.k === "warm")[0];
  const dark = vis((it) => it.k === "black").length > 0;
  const statics = vis((it) => it.k === "static");
  const flash = vis((it) => it.k === "flash")[0];
  const credit = vis((it) => it.k === "credit")[0];

  return (
    <div className={`lx-film ${out ? "lx-out" : ""} ${dark ? "lx-dark" : ""}`} style={{ "--fade": `${script.fadeOutSec}s` } as CSSProperties}>
      <Stage key={mode} mode={mode} />
      <Grain />
      <div className="lx-vig" aria-hidden />

      <div className="lx-controls">
        {tap && <button className="chip-btn lx-tapsound" onClick={enableSound}>Tap for sound</button>}
        <button onClick={onToggleMute} aria-pressed={muted} aria-label={muted ? "Unmute sound" : "Mute sound"} className="chip-btn !shadow-none !bg-transparent !text-[#f1ece5] hover:!bg-accent hover:!text-[#080808]">{muted ? "Muted" : "Sound"}</button>
      </div>

      {/* birthday: a short golden bloom behind the cake photograph and the name */}
      {warm && <div className={cls(warm.i, "lx-warm")} aria-hidden><span className="lx-warm-core" /><span className="lx-warm-ring" /></div>}

      {/* Araku photograph: warm film treatment, slow push-in, soft light sweep. Never altered beyond a faint grade. */}
      {photos.map(({ it, i }) => {
        const src = media.imgs[it.src ?? ""]; if (!src) return null;
        return (
          <div key={i} className={cls(i, `lx-photo ${it.flat ? "lx-flat" : ""}`)}>
            <div className="lx-photo-bg" style={{ backgroundImage: `url(${src})` }} aria-hidden />
            <div className={`lx-photo-frame ${(it.ar ?? 1) > 1.2 ? "lx-wide" : (it.ar ?? 1) < 0.8 ? "lx-tall" : ""}`} style={{ "--ar": it.ar ?? 1 } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="lx-photo-img" draggable={false} />
              <span className="lx-photo-warm" aria-hidden />
              <span className="lx-photo-sweep" aria-hidden />
            </div>
          </div>
        );
      })}

      {code && <div className={cls(code.i, "lx-codelayer")}><CodeWin /></div>}

      {clip && media.clipUrl && <div className={cls(clip.i, "lx-clip-layer")}><Clip src={media.clipUrl} freezeAt={clip.it.freezeAt ?? 7.4} /></div>}

      {/* main text layer: one line at a time */}
      <div className="lx-center">
        {items.map((it, i) => act[i] && it.k === "text" && !it.pos ? textEl(it, i) : null)}
        {items.map((it, i) => act[i] && it.k === "beats" ? (
          <div key={i} className={cls(i, "lx-beats")}>
            {it.lines!.map((l, n) => <p key={n} className={`lx-t lx-${it.style} lx-fx-${it.fx}`} style={{ animationDelay: `${(n * (it.step ?? 1)).toFixed(2)}s` }}>{l}</p>)}
          </div>
        ) : null)}
      </div>

      {/* caption under the photograph */}
      <div className="lx-caps">
        {items.map((it, i) => act[i] && it.k === "text" && it.pos === "photo" ? textEl(it, i) : null)}
      </div>

      {logo && (
        <div className={cls(logo.i, "lx-logowrap")}>
          <div className="lx-logo">
            <span className="lx-tile"><Mark className="lx-markg" /></span>
            <span className="lx-word">Caliber<span className="text-accent">ont</span></span>
          </div>
          <span className="lx-logoglow" aria-hidden />
        </div>
      )}
      <div className="lx-under">
        {items.map((it, i) => act[i] && it.k === "text" && it.pos === "under" ? textEl(it, i) : null)}
      </div>

      {liveItem && (
        <>
          <span className="lx-flash" aria-hidden />
          <div className="lx-livecol">
            {items.map((it, i) => act[i] && it.k === "text" && it.pos === "live" ? textEl(it, i) : null)}
          </div>
        </>
      )}

      {team && (
        <div className={cls(team.i, "lx-team")}>
          <p className="lx-team-title">{team.it.title}</p>
          <ul>
            {team.it.members!.map((m, n) => (
              <li key={m.name} style={{ animationDelay: `${(0.7 + n * (team.it.step ?? 0.9)).toFixed(2)}s` }}>
                <b>{m.name}</b><span>{m.role}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* the interruption: digital static, then an impact flash */}
      {statics.map(({ it, i }) => <div key={i} className={`lx-static lx-static-${it.level ?? "high"}`} aria-hidden><span /><span /></div>)}
      {flash && <span key={flash.i} className="lx-impact" aria-hidden />}

      {live === "failed" && (
        <div className="lx-fail" role="alert">
          <p>The launch could not be confirmed.</p>
          <p className="lx-fail-sub">Nothing went live. The website remains locked.</p>
          <button className="btn btn-lg" onClick={() => onDone("/")}>Back</button>
        </div>
      )}
      {credit && script.credit && <p className={cls(credit.i, "lx-credit")}>{script.credit}</p>}
    </div>
  );
}
