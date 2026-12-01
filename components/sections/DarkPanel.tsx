"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Light to dark and back again without a hard cut: the dark panel grows out of rounded corners into full width
 *  as it arrives, then softens back into a rounded panel as it leaves. */
export default function DarkPanel({ id, children }: { id?: string; children: React.ReactNode }) {
  const wrap = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const p = panel.current!, w = wrap.current!;
      gsap.fromTo(p, { borderTopLeftRadius: 80, borderTopRightRadius: 80, scale: 0.94, transformOrigin: "50% 0%" }, { borderTopLeftRadius: 0, borderTopRightRadius: 0, scale: 1, ease: "none", scrollTrigger: { trigger: w, start: "top 92%", end: "top 18%", scrub: true } });
      gsap.fromTo(p, { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, scale: 1, transformOrigin: "50% 100%" }, { borderBottomLeftRadius: 80, borderBottomRightRadius: 80, scale: 0.95, ease: "none", immediateRender: false, scrollTrigger: { trigger: w, start: "bottom 78%", end: "bottom 8%", scrub: true } });
    });
    return () => mm.revert();
  }, []);
  return (
    <section id={id} ref={wrap} className="relative overflow-x-clip">
      <div ref={panel} className="on-dark">{children}</div>
    </section>
  );
}
