import { SplitH } from "@/components/motion/Split";
import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { company } from "@/lib/content";

export const metadata: Metadata = { title: "Contact | Caliberont", description: "Let's build something that moves your business forward. Caliberont Solutions, Raidurg, Hyderabad." };

export default function Contact() {
  return (
    <section className="py-16 lg:py-24">
      <div className="container grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <p className="eyebrow reveal">Let&apos;s talk about <b>ideas</b></p>
          <SplitH as="h1" className="t-h2 mt-4" text={"Contact us"} />
          <p className="lead reveal mt-6">Let's build something that moves your business forward. Share your goals, timeline, and any links you already have, and we will get back to you.</p>
          <p className="note reveal mt-4">tell us a little about your project</p>
          <dl className="reveal mt-10 divide-y-2 divide-[color:var(--line)] border-y-2 border-line">
            {[["Email", company.email, `mailto:${company.email}`], ["Phone", company.phone, company.phoneHref], ["Office", company.location, ""]].map(([k, v, h]) => (
              <div key={k} className="grid grid-cols-[84px_1fr] items-baseline gap-4 py-4">
                <dt className="eyebrow text-muted">{k}</dt>
                <dd className="text-[18px] font-bold leading-tight">{h ? <a href={h} className="break-all underline decoration-accent decoration-[3px] underline-offset-4 hover:bg-accent/30">{v}</a> : v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="reveal"><ContactForm /></div>
      </div>
    </section>
  );
}
