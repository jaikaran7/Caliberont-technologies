import { SplitH } from "@/components/motion/Split";
import type { Metadata } from "next";
import { projects } from "@/lib/content";
import ProjectCard from "@/components/ProjectCard";
import CtaBand from "@/components/sections/CtaBand";

export const metadata: Metadata = { title: "Work | Caliberont", description: "Websites, ERP, e-commerce and admin systems built by Caliberont Solutions." };

export default function Work() {
  return (
    <>
      <section className="py-16 lg:py-24">
        <div className="container">
          <p className="eyebrow reveal">Selected <b>work</b></p>
          <SplitH as="h1" className="t-h1 mt-4" text={"Work"} />
          <p className="lead reveal mt-6">Everything we have shipped end to end: the website or product, and the admin system that runs behind it.</p>
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">{projects.map((p) => (<ProjectCard key={p.slug} p={p} />))}</div>
          <p className="note reveal mt-8">admin walkthroughs available on request</p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
