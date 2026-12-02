import MotionProvider from "@/components/motion/MotionProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/chat/ChatWidget";

/** The existing site shell. Kept out of the root layout so the Coming Soon page ships none of it. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <MotionProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <ChatWidget />
    </MotionProvider>
  );
}
