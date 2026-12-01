import { process } from "@/lib/content";
import { SplitH } from "@/components/motion/Split";
import DarkPanel from "./DarkPanel";

export default function Process() {
  return (
    <DarkPanel id="process">
      <div className="container py-20 lg:py-28">
        <p className="eyebrow reveal text-accent">Process</p>
        <SplitH as="h2" className="t-h2 mt-4 max-w-[19ch]" text="Small team. Senior craft. A bias toward shipping." />
        <p className="lead reveal mt-6">Four phases, every engagement.</p>
        <div className="mt-12 grid gap-4">
          {process.map((s) => (
            <article key={s.n} className="reveal card grid items-start gap-3 !shadow-none md:grid-cols-[96px_1fr] md:items-center">
              <span className="script px-6 pt-5 text-[48px] leading-[48px] text-accent md:pl-8 md:pt-0">{s.n}</span>
              <div className="px-6 pb-6 md:py-6 md:pl-0 md:pr-8"><h3 className="t-h3">{s.title}</h3><p className="mt-2 max-w-[62ch] text-[16px] leading-7 text-muted">{s.body}</p></div>
            </article>
          ))}
        </div>
      </div>
    </DarkPanel>
  );
}
