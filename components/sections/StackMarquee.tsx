"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { stack } from "@/lib/content";
import icons from "@/lib/stack-icons.json";

const key: Record<string, string> = { "Next.js": "siNextdotjs", TypeScript: "siTypescript", React: "siReact", "Tailwind CSS": "siTailwindcss", PostgreSQL: "siPostgresql", Vercel: "siVercel", Docker: "siDocker", OpenAI: "siOpenai", Python: "siPython", FastAPI: "siFastapi" };
const I = icons as Record<string, { path: string }>;

/** Tech stack marquee: drifts on its own, accelerates and follows scroll direction with scroll velocity, eases when hovered. */
export default function StackMarquee() {
  const track = useRef<HTMLUListElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      const loop = gsap.to(el, { xPercent: -50, ease: "none", duration: 40, repeat: -1 });
      const items = el.querySelectorAll("[data-first] li, li[data-first]");
      gsap.from(items, { y: 28, autoAlpha: 0, duration: 0.7, stagger: 0.05, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      const st = ScrollTrigger.create({
        start: 0, end: "max",
        onUpdate: (self) => {
          const dir = self.direction || 1;
          const boost = Math.min(Math.abs(self.getVelocity()) / 320, 4);
          gsap.to(loop, { timeScale: dir * (1 + boost), duration: 0.25, overwrite: true, onComplete: () => { gsap.to(loop, { timeScale: dir, duration: 1.6, ease: "power2.out" }); } });
        },
      });
      const slow = () => gsap.to(loop, { timeScale: 0.2, duration: 0.5 });
      const resume = () => gsap.to(loop, { timeScale: loop.timeScale() < 0 ? -1 : 1, duration: 0.6 });
      el.addEventListener("pointerenter", slow); el.addEventListener("pointerleave", resume);
      return () => { st.kill(); loop.kill(); el.removeEventListener("pointerenter", slow); el.removeEventListener("pointerleave", resume); gsap.set(el, { clearProps: "transform" }); };
    });
    return () => mm.revert();
  }, []);
  const row = (k: string) => stack.map((s) => (
    <li key={k + s} data-first={k === "a" ? "" : undefined} className="group flex w-[130px] shrink-0 cursor-default flex-col items-center gap-3 sm:w-[150px]">
      <svg viewBox="0 0 24 24" className="h-9 w-9 transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-110 group-hover:text-accent" fill="currentColor" aria-hidden><path d={I[key[s]].path} /></svg>
      <span className="text-[11px] font-black uppercase leading-[16px] tracking-[0.06em] transition-colors group-hover:text-accent">{s}</span>
    </li>
  ));
  return (
    <section className="border-b-2 border-line py-10" aria-label="Technology stack">
      <p className="eyebrow reveal text-center">The stack we ship in</p>
      <div className="marquee mt-8 overflow-hidden motion-reduce:overflow-x-auto">
        <ul ref={track} className="marquee-track !animate-none">{row("a")}{row("b")}</ul>
      </div>
    </section>
  );
}
