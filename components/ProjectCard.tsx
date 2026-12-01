import type { Project } from "@/lib/content";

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

export default function ProjectCard({ p }: { p: Project }) {
  const inner = (
    <>
      <div className="relative aspect-[1440/780] overflow-hidden border-b-2 border-line bg-sunken">
        {p.img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.img} alt={p.alt} width={1440} height={780} loading="lazy" className="absolute max-w-none object-cover object-top" style={p.crop ? { width: "112%", height: "112%", left: "-6%", top: "-11.5%" } : { width: "100%", height: "100%", left: 0, top: 0 }} />
        ) : <Art kind={p.art!} label={p.status} />}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2"><span className="pill">{p.tag}</span><span className="text-[12px] font-bold text-muted">{p.status}</span></div>
        <h3 className="text-[24px] font-black leading-8">{p.title}</h3>
        <p className="body-sm">{p.blurb}</p>
      </div>
    </>
  );
  const cls = "reveal card lift flex flex-col overflow-hidden";
  return p.href
    ? <a href={p.href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={`${p.title} (opens in a new tab)`}>{inner}</a>
    : <article className={cls}>{inner}</article>;
}
