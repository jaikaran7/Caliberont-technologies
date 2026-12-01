import React from "react";
import Link from "next/link";
import { LOGO_PATH, LOGO_VIEWBOX } from "@/lib/logo";
import { SplitH } from "@/components/motion/Split";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const Arrow = () => (<svg className="arr" width="16" height="16" viewBox="0 0 16 16" {...S} strokeWidth={2.2} aria-hidden><path d="M2 8h11M9 4l4 4-4 4" /></svg>);
export const External = () => (<svg width="18" height="18" viewBox="0 0 24 24" {...S} aria-hidden><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>);
export const Mail = () => (<svg width="18" height="18" viewBox="0 0 24 24" {...S} aria-hidden><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>);
export const Check = () => (<svg className="check" viewBox="0 0 24 24" {...S} aria-hidden><circle cx="12" cy="12" r="9.5" /><path d="m8 12.5 3 3 5-6" /></svg>);

export function Icon({ name }: { name: string }) {
  const p = { width: 26, height: 26, viewBox: "0 0 24 24", "aria-hidden": true, ...S } as React.SVGProps<SVGSVGElement>;
  if (name === "web") return <svg {...p}><path d="m4 20 11-11" /><path d="m15 9 2-2 3 3-2 2z" /><path d="M7 4v3M5.5 5.5h3M19 15v3M17.5 16.5h3" /></svg>;
  if (name === "app") return <svg {...p}><rect x="3" y="3" width="8" height="8" rx="2" /><circle cx="17" cy="7" r="4" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></svg>;
  if (name === "ai") return <svg {...p}><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" /><path d="m12 9-1.5 3H13l-1.5 3" /></svg>;
  return <svg {...p}><path d="M5 15c-1.5 1.3-2 4-2 4s2.7-.5 4-2M12 15l-3-3a22 22 0 0 1 2-4 11 11 0 0 1 9-5c0 3-1 7-5 11a22 22 0 0 1-4 2z" /><circle cx="15" cy="9" r="1" /></svg>;
}

export function LogoMark({ className = "h-10 w-auto" }: { className?: string }) {
  return (<svg viewBox={LOGO_VIEWBOX} className={className} fill="currentColor" aria-hidden><path d={LOGO_PATH} strokeLinejoin="round" stroke="currentColor" strokeWidth=".6" /></svg>);
}
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="Caliberont Solutions home" className={`inline-flex items-center gap-3 ${className}`}>
      <span className="grid h-[46px] w-[46px] place-items-center rounded-[14px] bg-[#0b0b0b] text-[#f1ece5]"><LogoMark className="h-[24px] w-auto" /></span>
      <span className="text-[26px] font-semibold leading-none min-[380px]:text-[34px] tracking-[-0.01em]">Caliber<span className="text-accent">ont</span></span>
    </Link>
  );
}

export function SectionHead({ eyebrow, accent, title, lead, note, children }: { eyebrow: string; accent?: string; title: string; lead?: string; note?: string; children?: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow reveal">{eyebrow}{accent && <> <b>{accent}</b></>}</p>
      <SplitH as="h2" className="t-h2 mt-4 max-w-[18ch] lg:max-w-[16ch]" text={title} />
      {lead && <p className="lead reveal mt-6">{lead}</p>}
      {note && <p className="note reveal mt-4">{note}</p>}
      {children}
    </div>
  );
}
