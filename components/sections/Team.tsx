import { SplitH } from "@/components/motion/Split";
import { team } from "@/lib/content";
import { Check, External } from "@/components/ui/bits";

export default function Team() {
  return (
    <section id="team" className="section py-20 lg:py-28">
      <div className="container">
        <p className="eyebrow reveal">Team</p>
        <SplitH as="h2" className="t-h2 mt-4 max-w-[16ch]" text={"Meet the people behind Caliberont."} />
        <p className="lead reveal mt-6">You work directly with the founders designing the systems and writing the code.</p>
        <div className="mt-12 grid gap-6 lg:grid-cols-3 lg:gap-8">
          {team.map((m) => (
            <article key={m.name} className="reveal card flex flex-col p-6 lg:p-7">
              {/* photo placeholder: swap this block for <img src="/team/name.jpg" /> */}
              <div className="grid h-[104px] w-[104px] place-items-center rounded-[18px] border-2 border-line bg-accent text-[30px] font-black text-[#080808] shadow-[4px_4px_0_rgba(8,8,8,0.18)]" role="img" aria-label={`${m.name} photo placeholder`}>{m.initials}</div>
              <h3 className="t-h3 mt-6">{m.name}</h3>
              <p className="body-sm">{m.role}</p>
              <p className="body-sm mt-7">{m.bio}</p>
              <ul className="mt-5 space-y-2.5">{m.points.map((p) => (<li key={p} className="flex gap-3 text-[14px] leading-6 text-muted"><Check /><span>{p}</span></li>))}</ul>
              {m.linkedin && <a href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on LinkedIn`} className="mt-6 inline-flex items-center gap-2 text-[12px] font-black uppercase tracking-[0.04em] hover:text-accent">LinkedIn <External /></a>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
