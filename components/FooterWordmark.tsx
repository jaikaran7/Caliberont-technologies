"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Chars } from "@/components/motion/Split";

/** Oversized outlined wordmark. Letters rise out of the footer edge once, then each reacts to the pointer on hover. */
export default function FooterWordmark() {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const letters = ref.current!.querySelectorAll(".ch");
      gsap.fromTo(letters, { yPercent: 108, autoAlpha: 1 }, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.07, scrollTrigger: { trigger: ref.current, start: "top 94%", end: "max", once: true } });
    });
    return () => mm.revert();
  }, []);
  return (
    <p ref={ref} data-footer-chars aria-hidden className="foot-word stroke-wordmark select-none whitespace-nowrap text-center font-black uppercase leading-[0.86] tracking-[-0.03em] text-[clamp(44px,13.4vw,196px)]"><Chars text="Caliberont" /></p>
  );
}
