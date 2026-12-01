import { SplitH } from "@/components/motion/Split";
import { outcomes, moreCards } from "@/lib/content";

export default function Outcomes() {
  return (
    <>
      <section className="border-t-2 border-line py-14 lg:py-[72px]">
        <div className="container text-center">
          <p className="script reveal mx-auto max-w-[22ch] text-[36px] leading-[1.05] sm:text-[48px] lg:max-w-[26ch] lg:text-[60px] lg:leading-[60px]">We build software that keeps running <span className="text-accent">long after launch day.</span></p>
          <p className="eyebrow reveal mt-6 text-muted">— Caliberont</p>
        </div>
      </section>
      <section id="outcomes" className="section py-14 lg:py-20">
        <div className="container">
          <p className="eyebrow reveal">Problems solved</p>
          <SplitH as="h2" className="t-h2 mt-4 max-w-[14ch]" text={"Real problems, real systems."} />
          <p className="lead reveal mt-6">Each story starts with a business problem and the system we built for it. Client names are shown only where they are public.</p>
          <p className="note reveal mt-4">what we built to fix it</p>
          <div className="mt-12 grid gap-6">
            {outcomes.map((o) => (
              <article key={o.n} className="reveal card grid overflow-hidden lg:grid-cols-[1fr_1fr]">
                <div className="p-7 lg:p-9">
                  <p className="script text-[20px] leading-5 text-ink/60">№ {o.n}</p>
                  <p className="outline-heading outline-light mt-3 text-[48px] font-extrabold uppercase leading-[1] sm:text-[64px] lg:text-[88px] lg:leading-[88px]">{o.big}</p>
                  <p className="mt-5 text-[13px] font-bold uppercase leading-5 tracking-[0.1em] text-ink/70">{o.label}</p>
                </div>
                <div className="flex flex-col justify-center border-t-2 border-line p-7 lg:border-l-2 lg:border-t-0 lg:p-9">
                  <p className="text-[12px] font-black uppercase leading-4 tracking-[0.18em] text-accent">{o.tag}</p>
                  <blockquote className="mt-4 border-l-4 border-accent pl-5"><p className="script text-[30px] leading-[36px] sm:text-[36px] sm:leading-10">{o.quote}</p></blockquote>
                  <p className="mt-5 text-[14px] font-black uppercase leading-5 tracking-[0.1em]"><span className="font-normal">↳</span> {o.foot}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {moreCards.map((c) => (
              <article key={c.title} className="reveal card p-6">
                <span className="pill">{c.tag}</span>
                <h3 className="mt-4 text-[24px] font-black leading-8">{c.title}</h3>
                <p className="body-sm mt-3">{c.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
