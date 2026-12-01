import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Jost, Caveat } from "next/font/google";
import "./globals.css";
import MotionProvider from "@/components/motion/MotionProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { LogoMark } from "@/components/ui/bits";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost", display: "swap" });
const script = Caveat({ subsets: ["latin"], variable: "--font-script", display: "swap" });

export const metadata: Metadata = {
  title: "Caliberont | Software Engineering Company, Hyderabad",
  description: "Caliberont Solutions is a founder-led company building mobile applications, enterprise software, SaaS platforms and intelligent automation. Raidurg, Hyderabad. 10+ projects delivered.",
  openGraph: { title: "Caliberont Solutions", description: "Engineering better businesses.", type: "website" },
};
export const viewport: Viewport = { themeColor: "#f1ece5", width: "device-width", initialScale: 1 };
const boot = `try{var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion');if(localStorage.getItem('theme')==='dark')d.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jost.variable} ${script.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body>
        <MotionProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">Skip to content</a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <Link href="/contact" aria-label="Ask us a question" className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-[14px] font-black uppercase tracking-wider shadow-[4px_4px_0_rgba(8,8,8,0.22)] transition-transform hover:-translate-y-0.5">
            <LogoMark className="h-[18px] w-auto" />Ask
            <span className="relative flex h-2.5 w-2.5"><span className="ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" /></span>
          </Link>
        </MotionProvider>
      </body>
    </html>
  );
}
