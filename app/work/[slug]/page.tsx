import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "@/lib/content";
import { caseStudies } from "@/lib/case-studies";
import { Art } from "@/components/ProjectCard";
import { SplitH } from "@/components/motion/Split";
import { Arrow, Check, External } from "@/components/ui/bits";
import CtaBand from "@/components/sections/CtaBand";

export const dynamicParams = false;
export function generateStaticParams() { return projects.map((p) => ({ slug: p.slug })); }

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = projects.find((x) => x.slug === params.slug);
  if (!p) return {};
  return { title: p.title, description: caseStudies[p.slug]?.lead ?? p.blurb, openGraph: { title: `${p.title} | Caliberont`, description: p.blurb } };
}

export default function ProjectPage({ params }: { params: { slug: string } }) {
  const p = projects.find((x) => x.slug === params.slug);
  const c = p && caseStudies[p.slug];
  if (!p || !c) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const cards: [string, string][] = [["Problem", c.problem], ["Solution", c.solution], ["Our role", c.role]];
  return (
    <>
      <article className="py-12 lg:py-16">
        <div className="container">
          <Link href="/work" className="mb-10 inline-flex min-h-11 items-center gap-2 text-[14px] font-black uppercase tracking-[0.04em] hover:underline"><span className="rotate-180"><Arrow /></span> Back to work</Link>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div className="flex min-w-0 flex-col gap-8">
              <div>
                <div className="mb-5 flex flex-wrap items-center gap-2"><span className="chip">{p.tag}</span><span className="chip chip-fill">{p.status}</span></div>
                <SplitH as="h1" className="t-h1 outline-heading !text-[32px] !leading-[38px] min-[380px]:!text-[40px] min-[380px]:!leading-[44px] sm:!text-[64px] sm:!leading-[68px] [overflow-wrap:anywhere]" text={p.title} />
                <p className="lead mt-6">{c.lead}</p>
                <div className="mt-6 flex flex-wrap gap-2">{p.tags.map((t) => (<span key={t} className="chip">{t}</span>))}</div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {cards.map(([h, t]) => (
                  <div key={h} className="reveal card lift p-6"><h2 className="text-[16px] font-black">{h}</h2><p className="body-sm mt-3">{t}</p></div>
                ))}
                <div className="reveal card lift p-6">
                  <h2 className="text-[16px] font-black">What it covers</h2>
                  <ul className="mt-3 flex flex-col gap-2">{c.covers.map((x) => (<li key={x} className="flex gap-3 text-[14px] leading-6 text-muted"><Check /><span>{x}</span></li>))}</ul>
                </div>
              </div>
            </div>
            <div className="flex min-w-0 flex-col gap-6">
              <div className="reveal device">
                <div className="screen relative aspect-[1440/780]">
                  {p.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.img} alt={p.alt} width={1440} height={780} className="absolute inset-0 h-full w-full max-w-none object-cover object-top" />
                  ) : <Art kind={p.art!} label={p.status} />}
                </div>
              </div>
              <div className="reveal card p-6">
                <h2 className="text-[18px] font-black">{p.href ? "Links" : "Availability"}</h2>
                <p className="body-sm mt-2">{p.href ? "Open the live project in a new tab." : c.note}</p>
                {p.href && <div className="mt-5 flex flex-wrap gap-3"><a href={p.href} target="_blank" rel="noopener noreferrer" className="btn">{c.linkLabel ?? "Live site"} <External /></a></div>}
                {p.href && c.note && <p className="note mt-5 !text-[18px]">{c.note}</p>}
                {!p.href && <div className="mt-5"><Link href="/contact" className="btn btn-outline max-w-full !px-5 max-sm:!text-[14px]">Ask about this project <Arrow /></Link></div>}
              </div>
              {p.slug === "schoolkit" && <Link href="/schoolkit" className="btn btn-ghost w-fit !px-2 !text-[16px]">SchoolKit product page <Arrow /></Link>}
            </div>
          </div>
          <div className="mt-16 border-t-2 border-line pt-8">
            <p className="eyebrow">Next project</p>
            <Link href={`/work/${next.slug}`} className="mt-3 inline-flex items-center gap-3 text-[28px] font-black uppercase leading-tight hover:text-accent">{next.title} <Arrow /></Link>
          </div>
        </div>
      </article>
      <CtaBand />
    </>
  );
}
