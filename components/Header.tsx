"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { nav } from "@/lib/content";
import { Logo, Mail } from "@/components/ui/bits";

function Theme() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  return (
    <button aria-label="Toggle theme" aria-pressed={dark} className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-accent/30"
      onClick={() => { const d = !dark; setDark(d); document.documentElement.classList.toggle("dark", d); try { localStorage.setItem("theme", d ? "dark" : "light"); } catch {} }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        {dark ? <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>}
      </svg>
    </button>
  );
}
export default function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open]);
  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b-2 border-line bg-bg/90 backdrop-blur-xl">
        <div className="container flex h-[68px] items-center justify-between lg:h-[72px]">
          <Logo />
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (<Link key={n.href} href={n.href} className="rounded-full px-4 py-2 text-[15px] font-bold transition-colors duration-150 hover:bg-accent">{n.label}</Link>))}
          </nav>
          <div className="flex items-center gap-2">
            <Theme />
            <Link href="/contact" className="btn hidden !min-h-[48px] !px-7 sm:inline-flex"><Mail /> Contact</Link>
            <button className="grid h-11 w-11 place-items-center rounded-full border-2 border-line lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
              <span className="relative block h-3 w-5">
                <span className={`absolute left-0 h-0.5 w-5 bg-ink transition-all duration-300 ${open ? "top-1/2 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 top-1/2 h-0.5 w-5 bg-ink transition-opacity ${open ? "opacity-0" : ""}`} />
                <span className={`absolute left-0 h-0.5 w-5 bg-ink transition-all duration-300 ${open ? "top-1/2 -rotate-45" : "bottom-0"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>
      <div id="mobile-menu" aria-hidden={!open} className={`fixed inset-x-0 bottom-0 top-[68px] z-40 bg-bg lg:hidden ${open ? "translate-y-0 transition-transform duration-[400ms]" : "invisible pointer-events-none -translate-y-[110%] [transition:transform_.4s_cubic-bezier(.16,1,.3,1),visibility_0s_.4s]"}`}>
        <div className="container flex h-full flex-col justify-between py-8">
          <ul>{nav.map((n, i) => (
            <li key={n.href} className="border-b-2 border-line"><Link href={n.href} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="flex items-baseline gap-4 py-4 text-[40px] font-black uppercase"><span className="script text-2xl text-accent">0{i + 1}</span>{n.label}</Link></li>
          ))}</ul>
          <Link href="/contact" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="btn btn-lg btn-accent w-full"><Mail /> Contact us</Link>
        </div>
      </div>
    </>
  );
}
