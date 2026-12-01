import { services } from "@/lib/content";
import { Icon, SectionHead } from "@/components/ui/bits";

export default function Services() {
  return (
    <section id="services" className="section py-20 lg:py-28">
      <div className="container">
        <SectionHead eyebrow="What we do" title="Our services" lead="One team for the surface, the system, and the ship date. Bring the outcome, and we build the product path around it." note="four lanes, one delivery rhythm" />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <article key={s.title} className="reveal card lift flex flex-col p-6">
              <div className="icon-tile"><Icon name={s.icon} /></div>
              <h3 className="t-h3 mt-6">{s.title}</h3>
              <p className="script mt-2 text-[24px] leading-8">{s.sub}</p>
              <p className="body-sm mt-4">{s.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
