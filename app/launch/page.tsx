import type { Metadata } from "next";
import LaunchExperience from "@/components/launch/LaunchExperience";
import { OFFICIAL_LAUNCH_MS, environment, launchWindowOpen } from "@/lib/launch/config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "Caliberont | Coming Soon" },
  description: "Something extraordinary is coming.",
  robots: { index: false, follow: false },
};

// Server time decides whether the PIN interface exists at all. Before the official launch time
// (production only) it is not rendered and the API refuses requests.
export default function LaunchPage() {
  const now = Date.now();
  return <LaunchExperience opensAt={OFFICIAL_LAUNCH_MS} serverNow={now} pinOpen={launchWindowOpen(now)} rehearsal={environment() !== "production"} />;
}
