import type { Metadata } from "next";
import Chapter from "@/components/launch/Chapter";
import { environment } from "@/lib/launch/config";

export const dynamic = "force-dynamic";
// Deliberately neutral: no company name, no wording that hints at what this is.
const ICON = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0b0b0b"/><circle cx="16" cy="16" r="5" fill="none" stroke="#f1ece5" stroke-width="2"/></svg>');
export const metadata: Metadata = {
  title: { absolute: "04 / 12 / 2026" },
  description: "",
  robots: { index: false, follow: false },
  icons: { icon: ICON, shortcut: ICON, apple: ICON },
  openGraph: { title: "04 / 12 / 2026", description: "", type: "website", siteName: "04 / 12 / 2026" },
  twitter: { card: "summary", title: "04 / 12 / 2026", description: "" },
  appleWebApp: { title: "04 / 12 / 2026" },
};

export default function ChapterPage() {
  return <Chapter rehearsal={environment() !== "production"} />;
}
