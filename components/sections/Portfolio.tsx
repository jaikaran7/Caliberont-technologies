import Link from "next/link";
import { projects } from "@/lib/content";
import ProjectCard from "@/components/ProjectCard";
import { External } from "@/components/ui/bits";
import { SplitH } from "@/components/motion/Split";

export default function Portfolio() {
  return (
    <section id="work" className="section py-20 lg:py-28">
      <div className="container">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow reveal">Selected <b>work</b></p>
            <SplitH as="h2" className="t-h2 mt-4" text="Portfolio" />
            <p className="lead reveal mt-6">Live products we have shipped end to end, each with the website and the admin system that runs behind it.</p>
          </div>
          <Link href="/work" className="btn btn-outline btn-lg reveal self-start lg:self-end">See all work <External /></Link>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {projects.slice(0, 3).map((p) => (<ProjectCard key={p.slug} p={p} />))}
        </div>
      </div>
    </section>
  );
}
