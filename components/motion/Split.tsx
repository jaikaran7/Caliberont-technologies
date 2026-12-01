import React from "react";

/** Word-split heading: words sit in overflow-hidden masks so GSAP can rise them in. SSR-safe, screen-reader safe. */
export function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (<>{words.map((w, i) => (<React.Fragment key={i}><span className="sw" aria-hidden="true"><span className="sw-in">{w}</span></span>{i < words.length - 1 ? " " : ""}</React.Fragment>))}</>);
}
export function SplitH({ as: Tag = "h2", text, className = "" }: { as?: "h1" | "h2" | "h3"; text: string; className?: string }) {
  return <Tag className={className} aria-label={text} data-split>{<Words text={text} />}</Tag>;
}
/** Letter-split for oversized wordmarks. */
export function Chars({ text }: { text: string }) {
  return (<>{text.split("").map((c, i) => (<span key={i} className="ch-wrap" aria-hidden="true"><span className="ch">{c}</span></span>))}</>);
}
