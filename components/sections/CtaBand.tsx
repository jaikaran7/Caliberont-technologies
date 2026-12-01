import { SplitH } from "@/components/motion/Split";
import Link from "next/link";
import { Arrow } from "@/components/ui/bits";

/** Contact band above the footer: one full-width accent card with a hard shadow, like the GreedUp contact call-out. */
export default function CtaBand() {
  return (
    <section className="section" aria-label="Contact us">
      <div className="container py-20">
        <div className="reveal relative overflow-hidden rounded-[2rem] border-2 border-[#0a0a0a] bg-accent p-8 text-center text-[#080808] shadow-[10px_10px_0_rgba(8,8,8,0.18)] md:p-12">
          <div className="dot-matrix pointer-events-none absolute right-8 top-8 h-24 w-24 opacity-30 !text-[#080808]" aria-hidden />
          <p className="eyebrow">Let&apos;s talk about ideas</p>
          <SplitH as="h2" className="mx-auto mt-5 max-w-4xl text-5xl font-black uppercase leading-none sm:text-6xl" text="Contact us" />
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8">Tell us what you want to build. Share your goals, timeline, and any links you already have, and we will get back to you.</p>
          <div className="mt-8 flex justify-center">
            <Link href="/contact" className="btn !border-[#080808] !bg-[#080808] !text-[#f1ece5]">Start a project <Arrow /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
