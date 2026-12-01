import { SplitH } from "@/components/motion/Split";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { schoolkitModules, outcomes } from "@/lib/content";
import { Arrow, Check, External, Mail } from "@/components/ui/bits";
import CtaBand from "@/components/sections/CtaBand";

export const metadata: Metadata = { title: "SchoolKit ERP", description: "SchoolKit is a school ERP built by Caliberont: students, attendance, exams, fees, staff, communication and transport on one platform." };

const problems = ["Attendance still taken on paper and re-entered later", "Student records scattered across folders and drives", "Fee tracking spread over spreadsheets and receipt books", "Paper-based examination and marks workflows", "Parent communication that depends on printed circulars", "Multiple branches, each with its own way of working", "No real-time visibility for school leadership"];

export default function SchoolKit() {
  const o = outcomes[0];
  return (
    <>
      <section className="py-12 lg:py-16">
        <div className="container grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <div>
            <p className="eyebrow reveal">Our main <b>product</b></p>
            <SplitH as="h1" className="t-h1 outline-heading mt-4 !text-[44px] !leading-[48px] sm:!text-[72px] sm:!leading-[72px] lg:!text-[84px] lg:!leading-[84px]" text={"SchoolKit"} />
            <p className="script reveal mt-3 text-[40px] leading-none sm:text-[48px]">Everything a school needs, in one place</p>
            <p className="lead reveal mt-6">SchoolKit brings students, academics, attendance, examinations, fees, communication, staff, and everyday school operations together in one modern school ERP.</p>
            <div className="reveal mt-8 flex flex-wrap items-center gap-5">
              <a href="https://www.schoolkiterp.com" target="_blank" rel="noopener noreferrer" className="btn btn-lg !px-5 max-sm:!text-[15px]">Visit schoolkiterp.com <External /></a>
              <Link href="/contact" className="btn btn-ghost !text-[16px]"><Mail /> Request a demo <Arrow /></Link>
            </div>
          </div>
          <div className="reveal relative">
            <div className="dot-matrix animate-drift pointer-events-none absolute -right-3 -top-6 h-24 w-40 opacity-40" aria-hidden />
            <div className="device"><div className="screen relative aspect-[1440/780]">
              <Image src="/projects/schoolkit-hero.webp" alt="SchoolKit admin dashboard (sample data)" fill sizes="(min-width:1024px) 640px, 92vw" priority className="max-w-none object-cover" style={{ transform: "scale(1.14) translateY(-7%)", transformOrigin: "top center" }} />
            </div></div>
            <p className="note mt-4 !text-[18px]">screenshot from schoolkiterp.com, product demo shows sample data</p>
          </div>
        </div>
      </section>

      <section className="section py-14 lg:py-[72px]">
        <div className="container grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow reveal">The problem</p>
            <SplitH as="h2" className="t-h2 mt-4 max-w-[16ch]" text={"Running a school shouldn't mean managing dozens of systems."} />
            <p className="lead reveal mt-6">Most schools do not lack data. It is spread across registers, spreadsheets, drives, and disconnected tools, and every question costs a phone call.</p>
          </div>
          <ul className="space-y-4 self-center">{problems.map((p) => (<li key={p} className="reveal flex gap-3 text-[16px] leading-7 text-muted"><Check /><span>{p}</span></li>))}</ul>
        </div>
      </section>

      <section className="section py-14 lg:py-[72px]">
        <div className="container">
          <p className="eyebrow reveal">Product overview</p>
          <SplitH as="h2" className="t-h2 mt-4 max-w-[16ch]" text={"One platform. Every part of your school."} />
          <p className="lead reveal mt-6">Each module works on its own and shares the same students, staff, classes, and calendar, so information is entered once and used everywhere.</p>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {schoolkitModules.map(([n, d], i) => (
              <article key={n} className="reveal card lift p-5">
                <span className="script text-[28px] leading-none text-accent">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="t-h3 mt-3 !text-[16px] !leading-6">{n}</h3>
                <p className="body-sm mt-2">{d}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">{["Admin dashboard", "Teacher dashboard", "Parent dashboard"].map((d) => (<span key={d} className="pill reveal">{d}</span>))}</div>
        </div>
      </section>

      <section className="section py-14 lg:py-[72px]">
        <div className="container">
          <article className="reveal card grid overflow-hidden lg:grid-cols-[1fr_1fr]">
            <div className="p-7 lg:p-9">
              <p className="script text-[20px] leading-5 text-ink/60">School ERP</p>
              <p className="outline-heading outline-light mt-3 text-[48px] font-extrabold uppercase leading-[1] sm:text-[64px] lg:text-[88px] lg:leading-[88px]">{o.big}</p>
              <p className="mt-5 text-[13px] font-bold uppercase leading-5 tracking-[0.1em] text-ink/70">{o.label}</p>
            </div>
            <div className="flex flex-col justify-center border-t-2 border-line p-7 lg:border-l-2 lg:border-t-0 lg:p-9">
              <p className="text-[12px] font-black uppercase leading-4 tracking-[0.18em] text-accent">SchoolKit</p>
              <blockquote className="mt-4 border-l-4 border-accent pl-5"><p className="script text-[30px] leading-[36px] sm:text-[36px] sm:leading-10">{o.quote}</p></blockquote>
              <Link href="/contact" className="btn btn-lg btn-accent mt-8 self-start"><Mail /> Book a school demo</Link>
            </div>
          </article>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
