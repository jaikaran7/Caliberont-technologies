import Link from "next/link";
import Image from "next/image";
import { Arrow, Check } from "@/components/ui/bits";
import { SplitH } from "@/components/motion/Split";
import VoiceWave from "./VoiceWave";

function Block({ eyebrow, title, points, cta, href, children, flip }: { eyebrow: string; title: string; points: string[]; cta: string; href: string; children: React.ReactNode; flip?: boolean }) {
  return (
    <section className="section py-20 lg:py-24">
      <div className={`container grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
        <div className="min-w-0">
          <p className="eyebrow reveal">{eyebrow}</p>
          <SplitH as="h2" className="t-h2 mt-4 max-w-[17ch] break-words" text={title} />
          <ul className="mt-8 space-y-5">
            {points.map((p) => (<li key={p} className="reveal flex gap-3 text-[16px] leading-7 text-muted"><Check /><span>{p}</span></li>))}
          </ul>
          <Link href={href} className="btn btn-ghost reveal mt-8 !px-2 !text-[16px]">{cta} <Arrow /></Link>
        </div>
        <div className="reveal relative min-w-0">{children}</div>
      </div>
    </section>
  );
}

const nav = ["Dashboard", "Applications", "Job Postings", "Orders", "Stock", "Quotations", "Enquiries"];
const stages = ["Applied", "Screening", "Evaluation", "Offer", "Hired"];

export default function Proof() {
  return (
    <>
      <Block eyebrow="School ERP" title="One platform for every part of a school." cta="See proof" href="/schoolkit"
        points={["Students, attendance, academics, and examinations on one shared record.", "Fees, receipts, communication, staff, and transport managed from one admin.", "Role-based dashboards for admins, teachers, and parents across multiple branches."]}>
        <div className="dot-matrix animate-drift pointer-events-none absolute -right-2 -top-6 h-24 w-40 opacity-40" aria-hidden />
        <div className="device relative">
          <div data-mask className="screen relative aspect-[1440/780]">
            <div data-parallax="5" className="absolute inset-x-0 -inset-y-[8%]">
              <Image src="/projects/schoolkit-modules.webp" alt="SchoolKit product overview listing its school management modules" fill sizes="(min-width:1024px) 600px, 92vw" className="max-w-none object-cover object-top" style={{ transform: "scale(1.14) translateY(-4%)", transformOrigin: "top center" }} />
            </div>
          </div>
        </div>
        <p className="note mt-4 !text-[18px]">screenshot from schoolkiterp.com</p>
      </Block>
      <Block flip eyebrow="Web and software" title="Admin systems that actually run the business." cta="See proof" href="/work"
        points={["Hiring workflow for InTechRoot: job postings, applications, and a pipeline from applied to hired.", "Order flow for AM Global: products, categories, orders, stock, quotations, and customer enquiries.", "Interior projects, clients, quotations, and invoices managed behind the Imagine Walls site."]}>
        <div className="dot-matrix animate-drift pointer-events-none absolute -left-4 -top-6 h-24 w-40 opacity-40" aria-hidden />
        <div className="device relative">
          <div data-mask className="screen grid aspect-[1440/780] grid-cols-[28%_1fr] bg-sunken" aria-label="Illustrative admin layout">
            <div className="space-y-1.5 border-r-2 border-[#080808] bg-[#faf8f4] p-3 text-[#080808]">
              <p className="mb-2 text-[9px] font-black uppercase tracking-[0.14em]">Admin</p>
              {nav.map((n, i) => (<p key={n} className={`rounded-md px-2 py-1 text-[10px] font-bold ${i === 1 ? "bg-accent" : ""}`}>{n}</p>))}
            </div>
            <div className="space-y-3 p-4 text-[#080808]">
              <p className="text-[9px] font-black uppercase tracking-[0.14em]">Recruitment pipeline</p>
              <div className="flex gap-1.5">{stages.map((s, i) => (<span key={s} className={`flex-1 rounded-md border-2 border-[#080808] py-1.5 text-center text-[8px] font-black uppercase tracking-wide ${i === 2 ? "bg-accent" : "bg-[#faf8f4]"}`}>{s}</span>))}</div>
              <div className="rounded-lg border-2 border-[#080808] bg-[#faf8f4] p-2.5">{[0, 1, 2, 3].map((i) => (<div key={i} className="flex gap-3 border-b border-[#080808]/15 py-1.5 last:border-0"><span className="h-1.5 w-1/5 rounded-full bg-[#080808]/35" /><span className="h-1.5 flex-1 rounded-full bg-[#080808]/15" /><span className="h-1.5 w-1/6 rounded-full bg-[#080808]/35" /></div>))}</div>
            </div>
          </div>
        </div>
        <p className="note mt-4 !text-[18px]">illustrative layout of our admin systems</p>
      </Block>
      <Block eyebrow="AI and ML" title="Voice agents that answer, not just record." cta="Talk to us" href="/contact"
        points={["Voice agents that answer, qualify, and route calls.", "WhatsApp flows for enquiries, updates, and follow-ups.", "Every conversation lands as a clean record in your admin."]}>
        <div className="dot-matrix animate-drift pointer-events-none absolute -right-2 -top-6 h-24 w-40 opacity-40" aria-hidden />
        <div className="device relative"><div data-mask className="screen !bg-[#080808]"><VoiceWave /></div></div>
      </Block>
    </>
  );
}
