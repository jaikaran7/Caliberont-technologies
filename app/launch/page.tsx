import type { Metadata } from "next";
import LaunchExperience from "@/components/launch/LaunchExperience";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "Caliberont | Coming Soon" },
  description: "Something extraordinary is coming.",
  robots: { index: false, follow: false },
};
// 4 December 2026, 00:00 IST
export default function LaunchPage() { return <LaunchExperience target="2026-12-04T00:00:00+05:30" />; }
