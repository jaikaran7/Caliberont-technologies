import Link from "next/link";
import { Mail, Arrow } from "@/components/ui/bits";
import { Chars } from "@/components/motion/Split";
import { stats } from "@/lib/content";

const frames = [
  { src: "/projects/schoolkit-hero.webp", cls: "left-[0%] top-[9%] w-[64%] -rotate-[7deg]", alt: "SchoolKit ERP dashboard", crop: true, depth: 16 },
  { src: "/projects/intechroot.webp", cls: "right-[-2%] top-[30%] w-[58%] rotate-[6deg]", alt: "InTechRoot website", depth: -12 },
  { src: "/projects/am-global.webp", cls: "bottom-[3%] left-[13%] w-[62%] -rotate-[3deg]", alt: "AM Global Packaging storefront", depth: 22 },
];

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="container relative grid items-center gap-10 py-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-8 lg:px-10 lg:py-12">
        <div className="min-w-0">
          <p data-hero="kicker" className="eyebrow !text-[14px] !tracking-[0.2em]">Hello world, <b>we are</b></p>
          <div className="relative mt-5">
            <div className="dot-matrix animate-drift pointer-events-none absolute -left-8 -top-5 hidden h-28 w-28 opacity-40 lg:block" aria-hidden />
            <h1 data-hero="title" data-chars aria-label="Caliberont" className="t-h1 outline-heading relative whitespace-nowrap !tracking-[-0.02em] lg:!text-[min(96px,6vw)] lg:!leading-[1.02]"><Chars text="Caliberont" /></h1>
          </div>
          <p data-hero="sub" className="mt-3 flex flex-wrap items-baseline gap-x-4">
            <span className="script text-[40px] leading-none sm:text-[48px]">Engineering better businesses.</span>
            <span className="note !text-[18px] !font-bold !leading-6 !text-accent">founder-led software company</span>
          </p>
          <p data-hero="lead" className="mt-8 max-w-[34rem] text-[18px] leading-8 text-muted lg:text-[20px] lg:leading-9">A founder-led company building mobile applications, enterprise software, SaaS platforms, and intelligent automation systems for growing businesses.</p>
          <ul className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:max-w-[34rem]">
            {stats.map((s) => (
              <li data-hero="stat" key={s.l} className="flex min-h-[112px] flex-col rounded-[18px] border-2 border-line bg-surface px-5 py-4 shadow-[4px_4px_0_rgba(8,8,8,0.2)]">
                <div className="text-[26px] font-black leading-[1.05]">{s.v}</div>
                <div className="mt-auto pt-2 text-[10px] font-black uppercase leading-[15px] tracking-[0.08em] text-accent">{s.l}</div>
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap items-center gap-6">
            <Link data-hero="cta" href="/contact" className="btn btn-lg"><Mail /> Contact us</Link>
            <Link data-hero="cta" href="/work" className="btn btn-ghost !text-[16px]">View portfolio <Arrow /></Link>
          </div>
        </div>
        <div data-hero="visual" className="relative mx-auto aspect-square w-full max-w-[560px]" aria-label="Selected project screenshots">
          <div className="absolute inset-[8%] rounded-full border-2 border-ink bg-accent" aria-hidden />
          <div className="dot-matrix animate-drift pointer-events-none absolute right-[3%] top-[2%] h-[26%] w-[26%] opacity-60" aria-hidden />
          <div className="dot-matrix animate-drift pointer-events-none absolute bottom-0 left-0 h-[24%] w-[24%] opacity-50" aria-hidden />
          {frames.map((f) => (
            <div key={f.src} className={`absolute ${f.cls}`}>
              <div data-depth={f.depth} className="device !rounded-[20px] !p-[7px]">
                <div className="screen relative aspect-[16/9.4] !rounded-[13px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.src} alt={f.alt} width={1440} height={780} className="absolute max-w-none object-cover object-top" style={f.crop ? { width: "114%", height: "114%", left: "-7%", top: "-12%" } : { width: "100%", height: "100%", left: 0, top: 0 }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
