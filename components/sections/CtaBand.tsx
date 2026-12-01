import { SplitH } from "@/components/motion/Split";
import Link from "next/link";
import { Mail } from "@/components/ui/bits";

export default function CtaBand() {
  return (
    <section className="section py-20 lg:py-28">
      <div className="container">
        <p className="eyebrow reveal">Let&apos;s talk about ideas</p>
        <SplitH as="h2" className="t-h2 mt-4" text={"Contact us"} />
        <p className="reveal mt-6 max-w-[672px] text-[18px] leading-8">Tell us what you want to ship. Send the outcome, constraints, and links you already have. A real builder from the team replies.</p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <Link href="/contact" className="btn btn-lg reveal"><Mail /> Start a project</Link>
          <p className="note reveal">no forms to dread, just a conversation</p>
        </div>
      </div>
    </section>
  );
}
