"use client";
import { useEffect, useRef, useState } from "react";
import { LOGO_PATH, LOGO_VIEWBOX } from "@/lib/logo";

function Mark({ className }: { className?: string }) {
  return <svg viewBox={LOGO_VIEWBOX} className={className} fill="currentColor" aria-hidden><path d={LOGO_PATH} stroke="currentColor" strokeWidth=".6" strokeLinejoin="round" /></svg>;
}
function Lockup() {
  return (
    <div className="inline-flex items-center gap-3">
      <span className="grid h-[46px] w-[46px] place-items-center rounded-[14px] bg-[#0b0b0b] text-[#f1ece5] ring-2 ring-[#f1ece5]/25"><Mark className="h-[24px] w-auto" /></span>
      <span className="text-[30px] font-semibold leading-none tracking-[-0.01em]">Caliber<span className="text-accent">ont</span></span>
    </div>
  );
}
const pad = (n: number) => String(n).padStart(2, "0");
function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

// Public Coming Soon page. Display only. The countdown is anchored to SERVER time and advanced by the
// monotonic clock, so changing the device clock cannot move it. Nothing here can launch anything.
export default function ComingSoon({ opensAt, serverNow }: { opensAt: number; serverNow: number }) {
  const [now, setNow] = useState<number | null>(null);
  const anchor = useRef<{ s: number; p: number } | null>(null);
  useEffect(() => {
    anchor.current = { s: serverNow, p: performance.now() };
    const tick = () => setNow(anchor.current!.s + (performance.now() - anchor.current!.p));
    tick(); const t = setInterval(tick, 1000); return () => clearInterval(t);
  }, [serverNow]);
  const left = now == null ? null : opensAt - now;
  const ready = left != null && left <= 0;
  const c = parts(left ?? 0);

  // Once the countdown is over, quietly watch for the site to go live and then load it.
  useEffect(() => {
    if (!ready) return;
    let stop = false;
    const poll = async () => {
      try { const j = await (await fetch("/api/launch/status", { cache: "no-store" })).json(); if (j.launched && !stop) { location.reload(); return; } } catch {}
      if (!stop) setTimeout(poll, 4000);
    };
    poll(); return () => { stop = true; };
  }, [ready]);

  return (
    <div className="on-dark relative min-h-[100dvh] overflow-hidden" style={{ background: "#080808" }}>
      <div className="lx-grid dot-matrix pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden />
      <div className="lx-scan pointer-events-none absolute inset-x-0 h-px bg-accent/40" aria-hidden />
      <div className="pointer-events-none absolute inset-0" aria-hidden style={{ background: "radial-gradient(ellipse at center, transparent 40%, #080808 100%)" }} />
      <main className="relative z-10 mx-auto flex min-h-[100dvh] max-w-[1100px] flex-col items-center justify-center px-5 py-10 text-center">
        <div className="lx-rise" style={{ animationDelay: "100ms" }}><Lockup /></div>
        <p className="eyebrow lx-rise mt-[clamp(20px,4vh,40px)]" style={{ animationDelay: "300ms" }}>Caliberont Technologies Private Limited <b>· Coming soon</b></p>
        <h1 className="t-h1 lx-rise mt-[clamp(14px,3vh,24px)] max-w-[14ch] !text-[clamp(36px,min(8.4vw,9vh),96px)] !leading-[0.98]" style={{ animationDelay: "500ms" }}>The Beginning of Something <span className="text-accent">Extraordinary.</span></h1>
        <div className="lx-rise mt-[clamp(24px,5vh,56px)] w-full max-w-[640px]" style={{ animationDelay: "800ms" }} role="timer" aria-label="Countdown to launch">
          {ready ? (
            <div className="card mx-auto px-8 py-8">
              <p className="eyebrow"><b>●</b> Almost here</p>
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
          <p className="note mt-6 !text-[22px]">{ready ? "Preparing…" : "4 December 2026, midnight IST"}</p>
        </div>
      </main>
    </div>
  );
}
