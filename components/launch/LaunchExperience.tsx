"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { LOGO_PATH, LOGO_VIEWBOX } from "@/lib/logo";
import { LaunchSound } from "@/lib/launch/sound";

type Phase = "locked" | "pin" | "verifying" | "granted" | "bday1" | "bday2" | "logo" | "live" | "out";
const SEQ: Phase[] = ["granted", "bday1", "bday2", "logo", "live", "out"];

function Mark({ className }: { className?: string }) {
  return <svg viewBox={LOGO_VIEWBOX} className={className} fill="currentColor" aria-hidden><path d={LOGO_PATH} stroke="currentColor" strokeWidth=".6" strokeLinejoin="round" /></svg>;
}
function Lockup({ size = "md" }: { size?: "md" | "lg" }) {
  const lg = size === "lg";
  return (
    <div className={`inline-flex items-center ${lg ? "gap-5" : "gap-3"}`}>
      <span className={`grid place-items-center bg-[#0b0b0b] text-[#f1ece5] ring-2 ring-[#f1ece5]/25 ${lg ? "h-[84px] w-[84px] rounded-[24px]" : "h-[46px] w-[46px] rounded-[14px]"}`}>
        <Mark className={lg ? "h-[44px] w-auto" : "h-[24px] w-auto"} />
      </span>
      <span className={`font-semibold leading-none tracking-[-0.01em] ${lg ? "text-[clamp(40px,8vw,72px)]" : "text-[30px]"}`}>Caliber<span className="text-accent">ont</span></span>
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");
function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

type Props = { opensAt: number; serverNow: number; pinOpen: boolean; rehearsal: boolean };

export default function LaunchExperience({ opensAt, serverNow, pinOpen: pinOpenInitial, rehearsal }: Props) {
  const [phase, setPhase] = useState<Phase>("locked");
  const [now, setNow] = useState<number | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const [muted, setMuted] = useState(false);
  const sound = useRef<LaunchSound | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const timers = useRef<number[]>([]);
  const busy = useRef(false);
  const reduced = useRef(false);
  // Display clock anchored to SERVER time and advanced by the monotonic clock, so changing the
  // device clock cannot move the countdown. (The server enforces the real gate regardless.)
  const anchor = useRef<{ s: number; p: number } | null>(null);
  const [pinOpen, setPinOpen] = useState(pinOpenInitial);
  const [attempts, setAttempts] = useState<number | null>(null);
  const autoOpened = useRef(false);

  useEffect(() => {
    sound.current = new LaunchSound();
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { if (localStorage.getItem("cb_launch_muted") === "1") { setMuted(true); sound.current.setMuted(true); } } catch {}
    anchor.current = { s: serverNow, p: performance.now() };
    const tick = () => setNow(anchor.current!.s + (performance.now() - anchor.current!.p));
    tick();
    const t = setInterval(tick, 1000);
    const tm = timers.current;
    return () => { clearInterval(t); tm.forEach(clearTimeout); };
  }, []);

  const toggleMute = () => {
    const m = !muted; setMuted(m); sound.current?.setMuted(m);
    try { localStorage.setItem("cb_launch_muted", m ? "1" : "0"); } catch {}
  };

  const openPin = () => {
    sound.current?.unlock(); setPhase("pin"); setError(""); setTimeout(() => input.current?.focus(), 60);
    // attempts used are stored server-side, so a refresh or another tab shows the same number
    fetch("/api/launch/status", { cache: "no-store" }).then((r) => r.json()).then((j) => { if (typeof j.attemptsRemaining === "number") setAttempts(j.attemptsRemaining); }).catch(() => {});
  };
  const closePin = () => { if (busy.current) return; setPhase("locked"); setPin(""); setError(""); };

  const goSite = useCallback((reveal: boolean) => {
    try { if (reveal) sessionStorage.setItem("cb_reveal", "1"); } catch {}
    window.location.replace("/");
  }, []);

  const runSequence = useCallback(() => {
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    const s = sound.current!;
    setPhase("granted"); s.granted();
    at(2000, () => { setPhase("bday1"); s.swell(); });
    at(4000, () => setPhase("bday2"));
    at(6000, () => { setPhase("logo"); s.impact(); setTimeout(() => s.shimmer(), 500); });
    at(9000, () => { setPhase("live"); s.finale(); });
    at(12000, () => setPhase("out"));
    at(13200, () => goSite(true));
  }, [goSite]);

  const submit = useCallback(async (value: string) => {
    if (busy.current) return;
    busy.current = true; setError("");
    const s = sound.current!; s.unlock();
    setPhase("verifying"); s.scan();
    const started = performance.now();
    let result: { ok?: boolean; first?: boolean; error?: string; retryAfter?: number; remaining?: number } = {};
    let status = 0;
    try {
      const res = await fetch("/api/launch/verify", { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin: value }) });
      status = res.status; result = await res.json().catch(() => ({}));
    } catch { status = 0; }
    const wait = Math.max(0, 2000 - (performance.now() - started));
    await new Promise((r) => setTimeout(r, wait));

    if (status === 200 && result.ok) {
      if (!result.first) { goSite(false); return; } // someone else already launched: straight to the site
      runSequence(); return;
    }
    busy.current = false;
    s.denied(); setPhase("pin"); setPin(""); setShake((n) => n + 1);
    if (status === 429) { const m = Math.max(1, Math.ceil((result.retryAfter ?? 900) / 60)); setError(`Too many attempts. Try again in ${m} minute${m > 1 ? "s" : ""}.`); }
    else if (status === 403 && result.error === "not_yet") { setPinOpen(false); setPhase("locked"); setPin(""); return; }
    else if (status === 401) { if (typeof result.remaining === "number") setAttempts(result.remaining); setError(result.remaining === 0 ? "Incorrect PIN. No attempts left for now." : "Incorrect PIN."); }
    else if (status === 503 || status === 0) setError("Launch service unavailable. The website remains locked.");
    else setError("Enter the six-digit PIN.");
    setTimeout(() => input.current?.focus(), 60);
  }, [goSite, runSequence]);

  const onPin = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 6);
    setPin(d); setError("");
    if (d.length === 6) void submit(d);
  };

  // ---- canvas: particles + restrained confetti during the logo reveal ----
  useEffect(() => {
    if (phase !== "logo" && phase !== "live") return;
    if (reduced.current) return;
    const cv = canvas.current; if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = (cv.width = innerWidth * dpr), H = (cv.height = innerHeight * dpr);
    const cx = W / 2, cy = H / 2 - 20 * dpr;
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const parts = Array.from({ length: 130 }, () => {
      const a = rnd(0, Math.PI * 2), r = rnd(Math.max(W, H) * 0.25, Math.max(W, H) * 0.6);
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, a, r: rnd(0.8, 2.2) * dpr, v: rnd(0.012, 0.03) };
    });
    const cols = ["#f1ece5", "#f1ece5", "#708aff", "#ffffff"];
    const conf = phase === "logo" ? Array.from({ length: 70 }, () => ({
      x: cx + rnd(-60, 60) * dpr, y: cy + rnd(-20, 20) * dpr,
      vx: rnd(-5, 5) * dpr, vy: rnd(-9, -3) * dpr, w: rnd(5, 9) * dpr, h: rnd(2, 4) * dpr, rot: rnd(0, 6.28), vr: rnd(-0.2, 0.2), c: cols[Math.floor(rnd(0, cols.length))], life: 1,
    })) : [];
    let raf = 0, start = performance.now();
    const loop = (t: number) => {
      const el = (t - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        if (phase === "logo") { p.x += (cx - p.x) * p.v; p.y += (cy - p.y) * p.v; }
        else { p.x += Math.cos(p.a) * 0.12 * dpr; p.y += Math.sin(p.a) * 0.12 * dpr; }
        const d = Math.hypot(p.x - cx, p.y - cy);
        ctx.globalAlpha = phase === "live" ? Math.max(0, 0.5 - el * 0.18) : Math.min(0.9, d / (120 * dpr));
        ctx.fillStyle = "#f1ece5"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      for (const c of conf) {
        c.vy += 0.16 * dpr; c.vx *= 0.99; c.x += c.vx; c.y += c.vy; c.rot += c.vr; c.life -= 0.0065;
        if (c.life <= 0) continue;
        ctx.save(); ctx.globalAlpha = Math.max(0, c.life); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillStyle = c.c; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const left = now == null ? null : opensAt - now;
  const ready = left != null && left <= 0;
  const c = parts(left ?? 0);

  // At zero: ask the SERVER whether the PIN window is open (it decides, not this clock), then
  // swap to the PIN interface without a refresh. Nothing is launched automatically.
  useEffect(() => {
    if (!ready || pinOpen) return;
    let stop = false;
    const poll = async () => {
      try { const j = await (await fetch("/api/launch/status", { cache: "no-store" })).json(); if (!stop && j.pinOpen) { setPinOpen(true); return; } } catch {}
      if (!stop) setTimeout(poll, 2000);
    };
    poll();
    return () => { stop = true; };
  }, [ready, pinOpen]);
  useEffect(() => {
    if (pinOpen && ready && !rehearsal && phase === "locked" && !autoOpened.current) { autoOpened.current = true; openPin(); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinOpen, ready, phase]);
  const seq = SEQ.includes(phase);
  const chars = (t: string, base = 0) => t.split("").map((ch, i) => <span key={i} className="lx-ch" style={{ animationDelay: `${base + i * 45}ms` }}>{ch === " " ? " " : ch}</span>);

  return (
    <div className="on-dark relative min-h-[100dvh] overflow-hidden" style={{ background: "#080808" }}>
      <div className="lx-grid dot-matrix pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden />
      <div className="lx-scan pointer-events-none absolute inset-x-0 h-px bg-accent/40" aria-hidden />
      <div className="pointer-events-none absolute inset-0" aria-hidden style={{ background: "radial-gradient(ellipse at center, transparent 40%, #080808 100%)" }} />
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 z-[5] h-full w-full" aria-hidden />

      <button onClick={toggleMute} aria-pressed={muted} aria-label={muted ? "Unmute sound" : "Mute sound"} className="chip-btn !shadow-none absolute right-4 top-4 z-30 !bg-transparent !text-[#f1ece5] hover:!bg-accent hover:!text-[#080808] sm:right-8 sm:top-8">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M11 5 6 9H2v6h4l5 4V5Z" />{muted ? <path d="m22 9-6 6m0-6 6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />}
        </svg>{muted ? "Muted" : "Sound"}
      </button>

      {/* ---------- Coming soon ---------- */}
      {!seq && (
        <main className={`relative z-10 mx-auto flex min-h-[100dvh] max-w-[1100px] flex-col items-center justify-center px-5 py-10 text-center transition-opacity duration-500 ${phase === "locked" ? "opacity-100" : "opacity-[0.12] pointer-events-none"}`} aria-hidden={phase !== "locked"}>
          <div className="lx-rise" style={{ animationDelay: "100ms" }}><Lockup /></div>
          <p className="eyebrow lx-rise mt-[clamp(20px,4vh,40px)]" style={{ animationDelay: "300ms" }}>Caliberont Technologies Private Limited <b>· Coming soon</b></p>
          <h1 className="t-h1 lx-rise mt-[clamp(14px,3vh,24px)] max-w-[14ch] !text-[clamp(36px,min(8.4vw,9vh),96px)] !leading-[0.98]" style={{ animationDelay: "500ms" }}>The Beginning of Something <span className="text-accent">Extraordinary.</span></h1>

          <div className="lx-rise mt-[clamp(24px,5vh,56px)] w-full max-w-[640px]" style={{ animationDelay: "800ms" }} role="timer" aria-label="Countdown to launch">
            {ready ? (
              <div className="card mx-auto px-8 py-8">
                <p className="eyebrow"><b>●</b> Ready to launch</p>
                <p className="mt-3 text-2xl font-black uppercase tracking-tight sm:text-3xl">The moment has arrived.</p>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                {([["Days", c.d], ["Hours", c.h], ["Minutes", c.m], ["Seconds", c.s]] as const).map(([l, v]) => (
                  <div key={l} className="card px-1 py-4 sm:py-5">
                    <div className="text-[clamp(28px,7vw,56px)] font-black leading-none tabular-nums">{left == null ? "––" : pad(v)}</div>
                    <div className="eyebrow mt-3 !text-[10px] text-muted sm:!text-[12px]">{l}</div>
                  </div>
                ))}
              </div>
            )}
            <p className="note mt-6 !text-[22px]">{ready ? (pinOpen ? "Awaiting authorisation." : "Preparing…") : "4 December 2026, midnight IST"}</p>
            {rehearsal && <p className="eyebrow mt-3 !text-[10px] text-muted">Rehearsal environment · unrestricted</p>}
          </div>

          {pinOpen && <button onClick={openPin} className="lx-rise chip-btn mt-[clamp(24px,5vh,56px)] !h-10 !bg-transparent !px-6 !text-[#f1ece5] !shadow-none !border-[#f1ece5]/40 hover:!border-accent hover:!bg-accent hover:!text-[#080808]" style={{ animationDelay: "1100ms" }}>Initiate Launch</button>}
        </main>
      )}

      {/* ---------- PIN entry ---------- */}
      {(phase === "pin" || phase === "verifying") && (
        <div className="absolute inset-0 z-20 grid place-items-center px-5" role="dialog" aria-modal="true" aria-label="Launch authorisation">
          <div className="card lx-pop relative w-full max-w-[460px] px-6 py-9 text-center sm:px-10">
            {phase === "pin" && <button onClick={closePin} aria-label="Close" className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full hover:bg-accent hover:text-[#080808]">✕</button>}
            <p className="eyebrow">{phase === "verifying" ? <>Verifying <b>●</b></> : <>Launch <b>authorisation</b></>}</p>
            <div key={shake} className={`relative mx-auto mt-7 max-w-[340px] ${shake ? "lx-shake" : ""}`} onClick={() => input.current?.focus()}>
              <div className="grid grid-cols-6 gap-2">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className={`relative grid h-14 place-items-center overflow-hidden rounded-xl border-2 text-2xl font-black sm:h-16 ${i === pin.length && phase === "pin" ? "border-accent" : "border-[#f1ece5]/30"}`}>
                    {pin[i] ? "•" : ""}
                    {phase === "verifying" && <span className="lx-cell absolute inset-0 bg-accent/30" style={{ animationDelay: `${i * 140}ms` }} />}
                  </div>
                ))}
              </div>
              {phase === "verifying" && <span className="lx-sweep absolute -inset-x-2 top-0 h-full w-8 bg-gradient-to-r from-transparent via-accent/50 to-transparent" aria-hidden />}
              <input ref={input} value={pin} onChange={(e) => onPin(e.target.value)} disabled={phase === "verifying"} inputMode="numeric" pattern="[0-9]*" autoComplete="one-time-code" maxLength={6} aria-label="Six digit launch PIN" className="absolute inset-0 h-full w-full cursor-text opacity-0" />
            </div>
            <p className="body-sm mt-6 min-h-[24px]" aria-live="polite" style={{ color: error ? "#ff8a80" : undefined }}>{phase === "verifying" ? "Verifying credentials…" : error || (attempts != null ? `Enter the six-digit PIN. ${attempts} attempt${attempts === 1 ? "" : "s"} remaining.` : "Enter the six-digit PIN.")}</p>
          </div>
        </div>
      )}

      {/* ---------- Cinematic sequence ---------- */}
      {seq && (
        <div className={`absolute inset-0 z-10 grid place-items-center px-5 text-center transition-opacity duration-[1200ms] ${phase === "out" ? "opacity-0" : "opacity-100"}`} aria-live="polite">
          {phase === "granted" && (
            <div key="g" className="lx-fade">
              <p className="eyebrow"><b>●</b> Authorised</p>
              <h2 className="t-h1 mt-5 !text-[clamp(40px,9vw,96px)]">{chars("Access Granted")}</h2>
              <p className="note mt-6">Initializing Launch</p>
              <div className="mx-auto mt-6 h-[3px] w-[min(320px,70vw)] overflow-hidden rounded-full bg-[#f1ece5]/15"><span className="lx-bar block h-full bg-accent" /></div>
            </div>
          )}
          {phase === "bday1" && <h2 key="b1" className="t-h1 !text-[clamp(44px,11vw,128px)] !leading-none">{chars("Happy Birthday!")}</h2>}
          {phase === "bday2" && (
            <div key="b2">
              <p className="script lx-fade text-[clamp(40px,8vw,88px)] leading-[1.05] text-[#f1ece5]">A new year.</p>
              <p className="script lx-fade text-[clamp(40px,8vw,88px)] leading-[1.05] text-accent" style={{ animationDelay: "700ms" }}>A new beginning.</p>
            </div>
          )}
          {phase === "logo" && (
            <div key="l" className="relative z-10 flex flex-col items-center">
              <div className="lx-logo"><Lockup size="lg" /></div>
              <p className="eyebrow lx-fade mt-8" style={{ animationDelay: "1400ms" }}>Technologies Private Limited</p>
            </div>
          )}
          {phase === "live" && (
            <div key="v" className="relative z-10">
              <h2 className="t-h2 lx-fade !text-[clamp(30px,6.4vw,64px)] !leading-[1.05]">Caliberont is<br />officially <span className="text-accent">live.</span></h2>
              <p className="lx-fade mt-8 text-[clamp(18px,3vw,28px)] font-black uppercase tracking-[0.22em]" style={{ animationDelay: "900ms" }}>caliberont.com</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
