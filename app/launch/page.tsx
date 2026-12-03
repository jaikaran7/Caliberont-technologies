import type { Metadata } from "next";
import ComingSoon from "@/components/launch/ComingSoon";
import { OFFICIAL_LAUNCH_MS } from "@/lib/launch/config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "Caliberont | Coming Soon" },
  description: "Something extraordinary is coming.",
  robots: { index: false, follow: false },
};

// Public Coming Soon page for caliberont.com while it is locked. Display only: no PIN, no launch controls.
export default function LaunchPage() {
  return <ComingSoon opensAt={OFFICIAL_LAUNCH_MS} serverNow={Date.now()} />;
}
