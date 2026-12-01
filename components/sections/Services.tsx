import { services } from "@/lib/content";
import { Icon, SectionHead } from "@/components/ui/bits";

export default function Services() {
  return (
    <section id="services" className="section py-14 lg:py-20">
      <div className="container">
        <SectionHead eyebrow="What we do" title="Our services" lead="From mobile apps to enterprise systems, we build software around the way your business actually works." note="built around your business" />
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
