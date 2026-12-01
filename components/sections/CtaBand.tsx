import { SplitH } from "@/components/motion/Split";
import Link from "next/link";
import { Mail } from "@/components/ui/bits";

export default function CtaBand() {
  return (
    <section className="section py-20 lg:py-28">
      <div className="container">
        <p className="eyebrow reveal">Contact us</p>
        <SplitH as="h2" className="t-h2 mt-4" text={"Let's build something that moves your business forward."} />
        <p className="reveal mt-6 max-w-[672px] text-[18px] leading-8">Tell us what you want to build. Share your goals, timeline, and any links you already have, and we will get back to you.</p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <Link href="/contact" className="btn btn-lg reveal"><Mail /> Start a project</Link>
          <p className="note reveal">just a conversation, no pressure</p>
        </div>
      </div>
    </section>
  );
}
