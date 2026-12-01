import type { Metadata, Viewport } from "next";
import { Jost, Caveat } from "next/font/google";
import "./globals.css";
import MotionProvider from "@/components/motion/MotionProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/chat/ChatWidget";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost", display: "swap" });
const script = Caveat({ subsets: ["latin"], variable: "--font-script", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://caliberont.com";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Caliberont | Software Engineering Company, Hyderabad", template: "%s | Caliberont" },
  description: "Caliberont Solutions is a founder-led company building mobile applications, enterprise software, SaaS platforms and intelligent automation. Raidurg, Hyderabad. 10+ projects delivered.",
  openGraph: { title: "Caliberont Solutions", description: "Engineering better businesses.", type: "website", siteName: "Caliberont Solutions", locale: "en_IN" },
  twitter: { card: "summary", title: "Caliberont Solutions", description: "Engineering better businesses." },
  icons: { icon: "/icon.svg" },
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
          <ChatWidget />
        </MotionProvider>
      </body>
    </html>
  );
}
