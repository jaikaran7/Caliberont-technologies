import Link from "next/link";
import type { Project } from "@/lib/content";
import { Arrow, External } from "@/components/ui/bits";

export function Art({ kind, label }: { kind: "vedha" | "hrms"; label: string }) {
  return (
    <div className="absolute inset-0 grid grid-cols-[24%_1fr] bg-sunken" aria-hidden>
      <div className="space-y-2.5 border-r-2 border-line bg-surface p-4"><span className="block h-3 w-3/4 rounded-full bg-ink" />{Array.from({ length: 5 }).map((_, i) => (<span key={i} className={`block h-2 rounded-full ${i === 1 ? "bg-accent" : "bg-ink/25"}`} style={{ width: `${72 - i * 7}%` }} />))}</div>
      <div className="space-y-3 p-4">
        <div className="flex gap-3">{[0, 1, 2].map((i) => (<span key={i} className="h-12 flex-1 rounded-xl border-2 border-line bg-surface" />))}</div>
        <div className="rounded-xl border-2 border-line bg-surface p-3">{Array.from({ length: kind === "vedha" ? 4 : 3 }).map((_, i) => (<div key={i} className="flex gap-3 border-b border-ink/15 py-2 last:border-0"><span className="h-2 w-1/5 rounded-full bg-ink/30" /><span className="h-2 flex-1 rounded-full bg-ink/15" /><span className="h-2 w-1/6 rounded-full bg-ink/30" /></div>))}</div>
      </div>
      <span className="absolute bottom-3 right-3 -rotate-3 rounded-md border-2 border-line bg-accent px-3 py-1 text-[11px] font-black uppercase tracking-widest text-[#080808]">{label}</span>
    </div>
  );
}

export default function ProjectCard({ p, reveal = true }: { p: Project; reveal?: boolean }) {
  return (
    <article className={`${reveal ? "reveal " : "pcard-in "}card lift relative flex h-full flex-col overflow-hidden`} data-cat={p.tags.join("|")}>
      <div className="relative aspect-[16/10] overflow-hidden border-b-2 border-line bg-sunken">
        {p.img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.img} alt={p.alt} width={1440} height={780} loading="lazy" className="absolute max-w-none object-cover object-top" style={{ width: "100%", height: "100%", left: 0, top: 0 }} />
        ) : <Art kind={p.art!} label={p.status} />}
      </div>
      <div className="flex flex-1 flex-col gap-5 p-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><span className="chip whitespace-nowrap">{p.tag}</span><span className="text-[12px] font-bold leading-4 text-muted">{p.status}</span></div>
          <h3 className="text-[24px] font-black leading-8"><Link href={`/work/${p.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-accent">{p.title}</Link></h3>
          <p className="body-sm">{p.blurb}</p>
        </div>
        <div className="mt-auto flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">{p.tags.map((t) => (<span key={t} className="chip chip-fill">{t}</span>))}</div>
          <span className="inline-flex w-fit items-center gap-2 text-[14px] font-black uppercase tracking-[0.04em]">View case study <Arrow /></span>
          {p.href && <a href={p.href} target="_blank" rel="noopener noreferrer" className="relative z-10 inline-flex w-fit items-center gap-2 text-[14px] font-black uppercase tracking-[0.04em] hover:text-accent" aria-label={`See project: ${p.title} (opens in a new tab)`}>See project <External /></a>}
        </div>
      </div>
    </article>
  );
}
