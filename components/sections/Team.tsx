import { SplitH } from "@/components/motion/Split";
import { team } from "@/lib/content";
import { Check } from "@/components/ui/bits";

export default function Team() {
  return (
    <section id="team" className="section py-20 lg:py-28">
      <div className="container">
        <p className="eyebrow reveal">Team</p>
        <SplitH as="h2" className="t-h2 mt-4 max-w-3xl" text={"Different expertise. One engineering vision."} />
        <p className="lead reveal mt-6">Bringing together product strategy, software engineering and intelligent automation to build technology that works in the real world.</p>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {team.map((m) => (
            <article key={m.name} className="reveal card flex h-full flex-col">
              <div className="flex flex-col gap-5 p-6">
                {/* photo placeholder: swap this block for <img src="/team/name.jpg" /> */}
                <div className="grid size-20 place-items-center rounded-2xl border-2 border-line bg-accent text-[26px] font-black text-[#080808] shadow-[7px_7px_0_rgba(16,16,16,0.18)]" role="img" aria-label={`${m.name} photo placeholder`}>{m.initials}</div>
                <div>
                  <h3 className="text-xl font-black uppercase">{m.name}</h3>
                  <p className="body-sm">{m.role}</p>
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-5 p-6 pt-0">
                <p className="body-sm">{m.bio}</p>
                <ul className="flex flex-col gap-2">{m.points.map((p) => (<li key={p} className="flex gap-3 text-[14px] leading-6 text-muted"><Check /><span>{p}</span></li>))}</ul>
                {m.linkedin && (
                  <div className="mt-auto flex flex-wrap gap-2">
                    <a href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on LinkedIn (opens in a new tab)`} className="chip-btn">LinkedIn</a>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
