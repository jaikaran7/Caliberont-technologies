import Link from "next/link";
import { company, nav, team } from "@/lib/content";
import { Logo } from "@/components/ui/bits";
import FooterWordmark from "@/components/FooterWordmark";

export default function Footer() {
  return (
    <footer className="section overflow-hidden border-t-[3px]">
      <div className="container py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.6fr)_minmax(0,0.9fr)] lg:gap-14">
          <div>
            <p className="eyebrow text-accent">The endplate</p>
            <p className="script mt-5 text-[clamp(30px,3.2vw,42px)] leading-tight">Built deliberately. <span className="text-accent">Shipped on purpose.</span></p>
            <p className="mt-4 max-w-[46ch] text-[16px] leading-7 text-muted">An independent software engineering studio shipping websites, ERP, SaaS, and automation for ambitious businesses.</p>
            <Link href="/contact" className="btn btn-lg btn-accent mt-8">Start a project</Link>
            <p className="note mt-5 inline-block sm:ml-4">replies within one business day</p>
          </div>
          <div>
            <p className="eyebrow mb-5">Navigate</p>
            <ul className="space-y-3">{nav.map((n) => (<li key={n.href}><Link href={n.href} className="text-[16px] font-bold hover:text-accent">{n.label}</Link></li>))}</ul>
          </div>
          <div>
            <p className="eyebrow mb-5">Team</p>
            <ul className="space-y-4">{team.map((m) => (<li key={m.name}><p className="text-[16px] font-bold leading-tight">{m.name}</p><p className="text-[14px] text-muted">{m.role.split(",")[0]}</p></li>))}</ul>
            <p className="eyebrow mb-3 mt-8">Reach us</p>
            <p className="text-[14px] leading-6 text-muted"><a href={company.phoneHref} className="hover:text-accent">{company.phone}</a><br /><a href={`mailto:${company.email}`} className="hover:text-accent">{company.email}</a><br />{company.location}</p>
          </div>
        </div>
        <div className="mt-16 overflow-hidden pb-2 lg:mt-20"><FooterWordmark /></div>
        <div className="mt-10 flex flex-col justify-between gap-4 border-t-2 border-line pt-6 sm:flex-row sm:items-center">
          <div className="origin-left scale-[0.7]"><Logo /></div>
          <p className="eyebrow text-muted">© {new Date().getFullYear()} Caliberont Solutions. All rights reserved.</p>
          <p className="eyebrow text-muted">Built with Next.js</p>
        </div>
      </div>
    </footer>
  );
}
