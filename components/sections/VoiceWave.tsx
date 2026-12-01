"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const N = 56;
const lines = [
  ["Agent", "Thanks for calling Caliberont. How can I help?"],
  ["Caller", "Can I book a school visit for Saturday?"],
  ["Agent", "Booked for 10:30. I've let the front office know."],
];

/** Illustrative AI voice agent waveform. Idles quietly, swells around the pointer, and "speaks" a sample exchange on demand.
 *  No audio, no microphone: purely programmatic, and static for reduced-motion users. */
export default function VoiceWave() {
  const box = useRef<HTMLDivElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const [on, setOn] = useState(false);
  const [step, setStep] = useState(-1);
  const live = useRef({ on: false, px: 0.5, pe: 0, env: 0 });

  useEffect(() => { live.current.on = on; }, [on]);
  useEffect(() => {
    if (!on) return;
    setStep(0);
    const t = setInterval(() => setStep((s) => { if (s >= lines.length - 1) { clearInterval(t); setTimeout(() => setOn(false), 1800); return s; } return s + 1; }), 2400);
    return () => clearInterval(t);
  }, [on]);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const set = (i: number, h: number) => { const b = bars.current[i]; if (b) b.style.transform = `scaleY(${h})`; };
    if (reduce) { for (let i = 0; i < N; i++) set(i, 0.2 + Math.abs(Math.sin(i * 0.4)) * 0.5); return; }
    const l = live.current;
    const tick = (time: number) => {
      l.env += ((l.on ? 1 : 0) - l.env) * 0.07;
      l.pe += ((l.pe > 0.01 && pointerIn ? 1 : 0) - l.pe) * 0.1;
      for (let i = 0; i < N; i++) {
        const x = i / (N - 1);
        const idle = 0.16 + 0.1 * Math.sin(time * 1.5 + i * 0.5);
        const speak = (0.3 + 0.7 * Math.abs(Math.sin(time * 6.5 + i * 0.45)) * Math.abs(Math.sin(time * 2.1 + i * 0.17))) * l.env;
        const bump = Math.exp(-((x - l.px) ** 2) / 0.012) * 0.75 * l.pe;
        set(i, Math.min(1, Math.max(0.06, idle + speak * 0.85 + bump)));
      }
    };
    let pointerIn = false;
    const el = box.current!;
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); l.px = (e.clientX - r.left) / r.width; pointerIn = true; l.pe = Math.max(l.pe, 0.02); };
    const leave = () => { pointerIn = false; };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);

  return (
    <div className="p-5 text-[#f1ece5] sm:p-7">
      <div className="mb-4 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.16em]">
        <span className="flex items-center gap-2"><span className="relative flex h-2 w-2"><span className={`absolute inline-flex h-full w-full rounded-full bg-accent ${on ? "ping" : ""}`} /><span className="relative inline-flex h-2 w-2 rounded-full bg-accent" /></span>Voice agent</span>
        <span className="text-[#f1ece5]/60">Illustrative</span>
      </div>
      <div ref={box} data-on={on} className="vw flex h-[130px] cursor-crosshair items-center gap-[3px] sm:h-[150px]" aria-hidden>
        {Array.from({ length: N }).map((_, i) => (<span key={i} ref={(e) => { bars.current[i] = e; }} className="block h-full flex-1 rounded-full" style={{ transform: "scaleY(0.2)", transformOrigin: "center", background: "" }} />))}
      </div>
      <div className="mt-5 min-h-[72px] border-t border-[#f1ece5]/20 pt-4" aria-live="polite">
        {step >= 0 && on || step >= 0 ? (
          <p className="text-[14px] leading-6"><b className="mr-2 text-[11px] font-black uppercase tracking-[0.14em] text-accent">{lines[Math.max(step, 0)][0]}</b>{lines[Math.max(step, 0)][1]}</p>
        ) : <p className="text-[14px] leading-6 text-[#f1ece5]/60">Move your cursor over the waveform, or play a sample exchange.</p>}
      </div>
      <button type="button" aria-pressed={on} onClick={() => { setStep(-1); setOn((v) => !v); }} className="btn mt-1 !min-h-[44px] !border-[#f1ece5] !bg-[#f1ece5] !text-[#080808]">{on ? "Stop sample" : "Play sample"}</button>
    </div>
  );
}
