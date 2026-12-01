import { SplitH } from "@/components/motion/Split";
import type { Metadata } from "next";
import WorkGrid from "@/components/WorkGrid";
import CtaBand from "@/components/sections/CtaBand";

export const metadata: Metadata = { title: "Work", description: "ERP, SaaS, business software and automation built by Caliberont Solutions." };

export default function Work() {
  return (
    <>
      <section className="border-b-2 border-line py-16 text-center lg:py-20">
        <div className="container">
          <p className="eyebrow reveal">Selected <b>work</b></p>
          <SplitH as="h1" className="t-h1 outline-heading mt-4 !text-[44px] !leading-[48px] sm:!text-[72px] sm:!leading-[72px]" text={"Portfolio"} />
          <p className="lead reveal mx-auto mt-6 max-w-3xl">Products and systems we have built, each marked as live, private, or in development. Filter by type, then open any live project.</p>
          <p className="note reveal mt-4 !text-[20px] !font-bold">built for real businesses</p>
        </div>
      </section>
      <section className="py-12 lg:py-14">
        <div className="container"><WorkGrid /></div>
      </section>
      <CtaBand />
    </>
  );
}
