import Link from "next/link";
import type { Metadata } from "next";
import SiteChrome from "@/components/SiteChrome";

export const metadata: Metadata = { title: "Page not found", description: "The page you are looking for does not exist.", robots: { index: false } };

export default function NotFound() {
  return (
    <SiteChrome>
    <section className="py-24 text-center lg:py-32">
      <div className="container">
        <p className="eyebrow">Error 404</p>
        <h1 className="t-h2 mt-4">Page not found</h1>
        <p className="lead mx-auto mt-6 max-w-xl">The page you are looking for does not exist or has moved. Head back home or tell us what you need.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn btn-lg btn-accent">Back to home</Link>
          <Link href="/contact" className="btn btn-lg btn-outline">Contact us</Link>
        </div>
      </div>
    </section>
    </SiteChrome>
  );
}
