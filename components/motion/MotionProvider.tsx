"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Global motion layer. Native scroll only (no smooth-scroll library, no scroll hijacking).
 * Section-specific choreography (services story, horizontal showcase, marquee, waveform,
 * dark panel, footer) lives in its own component and registers its own triggers.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    // in-page anchors: smooth scroll in JS (CSS smooth-scroll conflicts with ScrollTrigger)
    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a") as HTMLAnchorElement | null;
      if (!a || !a.hash || e.metaKey || e.ctrlKey) return;
      const u = new URL(a.href, location.href);
      if (u.pathname !== location.pathname) return;
      const target = document.querySelector(u.hash);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 82;
      window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    document.addEventListener("click", onAnchor);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const desktop = matchMedia("(min-width: 768px)").matches;
      const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
      gsap.defaults({ duration: 0.6, ease: "power3.out" });
      const once = (trigger: Element, start = "top 88%") => ({ trigger, start, end: "max", once: true });

      // 1. cinematic hero: wordmark letters rise out of masks, then the supporting copy follows
      if (document.querySelector("[data-chars]")) {
        gsap.timeline({ defaults: { ease: "power3.out" } })
          .to("[data-hero=kicker]", { autoAlpha: 1, y: 0, duration: 0.5 })
          .set("[data-hero=title]", { autoAlpha: 1, y: 0 }, 0.1)
          .fromTo("[data-chars] .ch", { yPercent: 118, rotate: 7, transformOrigin: "0% 100%", autoAlpha: 1 }, { yPercent: 0, rotate: 0, duration: 1.15, ease: "expo.out", stagger: 0.06 }, 0.15)
          .to("[data-hero=sub]", { autoAlpha: 1, y: 0, duration: 0.7 }, 0.85)
          .to("[data-hero=lead]", { autoAlpha: 1, y: 0, duration: 0.6 }, "-=0.45")
          .to("[data-hero=stat]", { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.07 }, "-=0.4")
          .to("[data-hero=cta]", { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08 }, "-=0.35")
          .to("[data-hero=visual]", { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out" }, 0.5);
      }

      // 2. scroll-triggered text: headings rise word by word out of their masks
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        gsap.fromTo(el.querySelectorAll(".sw-in"), { yPercent: 115, autoAlpha: 1 }, { yPercent: 0, duration: 0.95, ease: "expo.out", stagger: 0.05, scrollTrigger: once(el, "top 88%") });
      });

      // 3. cards, rows, paragraphs: batched fade-up (GreedUp rhythm)
      ScrollTrigger.batch(".reveal", {
        start: "top 88%", end: "max", once: true, interval: 0.08, batchMax: desktop ? 5 : 3,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 0.72, ease: "power3.out", stagger: 0.08, overwrite: "auto", clearProps: "willChange" }),
      });

      // 4. image masking: screenshots wipe open inside their frames
      gsap.utils.toArray<HTMLElement>("[data-mask]").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(0% 100% 0% 0% round 18px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 1.1, ease: "expo.out", scrollTrigger: once(el, "top 86%") });
      });

      // 5. subtle parallax: images drift a few percent against their frame
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amt = parseFloat(el.dataset.parallax || "6");
        gsap.fromTo(el, { yPercent: -amt }, { yPercent: amt, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });

      // 6. hero frames follow the pointer a few pixels (desktop only)
      const depthEls = gsap.utils.toArray<HTMLElement>("[data-depth]");
      let off: (() => void) | undefined;
      const hero = document.querySelector<HTMLElement>("#top");
      if (fine && hero && depthEls.length) {
        const qx = depthEls.map((e) => gsap.quickTo(e, "x", { duration: 0.9, ease: "power3.out" }));
        const qy = depthEls.map((e) => gsap.quickTo(e, "y", { duration: 0.9, ease: "power3.out" }));
        const move = (e: PointerEvent) => {
          const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
          depthEls.forEach((el, i) => { const d = parseFloat(el.dataset.depth || "10"); qx[i](nx * d); qy[i](ny * d); });
        };
        hero.addEventListener("pointermove", move);
        off = () => hero.removeEventListener("pointermove", move);
      }
      return () => off?.();
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { document.removeEventListener("click", onAnchor); mm.revert(); ScrollTrigger.getAll().forEach((t) => t.kill()); };
  }, [pathname]);
  return <>{children}</>;
}
