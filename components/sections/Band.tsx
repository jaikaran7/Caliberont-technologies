"use client";
import { useEffect, useState } from "react";
import { noList } from "@/lib/content";
import StackMarquee from "./StackMarquee";

/** Black ribbon: always visible; its four phrases appear once the visitor starts scrolling and then stay. */
export default function Band() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (window.scrollY > 8) { setShown(true); return; }
    const on = () => { if (window.scrollY > 8) { setShown(true); window.removeEventListener("scroll", on); } };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const fade = `transition-opacity duration-500 ${shown ? "opacity-100" : "opacity-0"}`;
  return (
    <>
      <section className="on-dark border-y-2 border-[#0a0a0a] py-7" aria-label="What we stand for">
        <div className="container">
          <ul className={`flex flex-wrap items-baseline justify-center gap-x-10 gap-y-3 ${fade}`}>
            {noList.map(([w, rest], i) => (
              <li key={w} className="flex items-baseline gap-3">
                <span className="text-[26px] font-black leading-none text-accent">{w}</span>
                <span className="text-[15px] font-black uppercase tracking-[0.08em]">{rest}</span>
                {i < noList.length - 1 && <span className="ml-7 hidden text-muted lg:inline" aria-hidden>·</span>}
              </li>
            ))}
          </ul>
          <p className={`note mt-8 text-center !text-[#f1ece5]/75 ${fade}`}>software that fits the way your business works.</p>
        </div>
      </section>
      <StackMarquee />
    </>
  );
}
