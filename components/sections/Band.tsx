import { noList } from "@/lib/content";
import StackMarquee from "./StackMarquee";

export default function Band() {
  return (
    <>
      <section className="on-dark border-y-2 border-[#0a0a0a] py-7" aria-label="What we stand for">
        <div className="container">
          <ul className="flex flex-wrap items-baseline justify-center gap-x-10 gap-y-3">
            {noList.map(([w, rest], i) => (
              <li key={w} className="reveal flex items-baseline gap-3">
                <span className="text-[26px] font-black leading-none text-accent">{w}</span>
                <span className="text-[15px] font-black uppercase tracking-[0.08em]">{rest}</span>
                {i < noList.length - 1 && <span className="ml-7 hidden text-muted lg:inline" aria-hidden>·</span>}
              </li>
            ))}
          </ul>
          <p className="note reveal mt-3 text-center !text-[#f1ece5]/75">software that fits the way your business works.</p>
        </div>
      </section>
      <StackMarquee />
    </>
  );
}
