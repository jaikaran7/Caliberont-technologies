"use client";
import { useState } from "react";
import ProjectCard from "@/components/ProjectCard";
import { projects } from "@/lib/content";

const FILTERS = ["All", "ERP", "Website", "E-commerce", "Admin system"];

/** Portfolio filter bar and card grid, laid out like the GreedUp portfolio. */
export default function WorkGrid() {
  const [f, setF] = useState("All");
  const list = f === "All" ? projects : projects.filter((p) => p.tags.includes(f));
  return (
    <>
      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="Filter projects">
        {FILTERS.map((x) => (<button key={x} type="button" className="filter" aria-pressed={f === x} onClick={() => setF(x)}>{x}</button>))}
      </div>
      <div key={f} className="mt-10 lg:min-h-[640px] grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((p) => (<ProjectCard key={p.slug} p={p} reveal={false} />))}</div>
      <p className="note mt-8 text-center">admin walkthroughs available on request</p>
    </>
  );
}
