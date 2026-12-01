"use client";
import { useState } from "react";
import { company } from "@/lib/content";
import { Mail } from "@/components/ui/bits";

type S = "idle" | "sending" | "sent" | "mailto" | "error";
const types = ["Mobile app", "ERP or enterprise software", "SaaS or cloud platform", "AI or intelligent automation", "Business process automation", "School ERP (SchoolKit)", "Not sure yet"];

export default function ContactForm() {
  const [s, setS] = useState<S>("idle");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const d = Object.fromEntries(new FormData(f)) as Record<string, string>;
    setS("sending"); setErr("");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
      const j = await r.json();
      if (!r.ok || !j.ok) { setS("error"); setErr(j.error || "Something went wrong."); return; }
      if (j.delivered) { setS("sent"); f.reset(); return; }
      const body = `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone || "-"}\nProject: ${d.type || "-"}\n\n${d.message}`;
      window.location.href = `mailto:${company.email}?subject=${encodeURIComponent("Project enquiry from " + d.name)}&body=${encodeURIComponent(body)}`;
      setS("mailto");
    } catch { setS("error"); setErr("Network error. Please email us directly."); }
  }
  const field = "w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 text-[16px] outline-none transition-shadow duration-150 focus:shadow-[4px_4px_0_var(--accent)] placeholder:text-muted/60";
  return (
    <form onSubmit={submit} noValidate className="card space-y-5 p-6 lg:p-8" aria-describedby="form-status">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block"><span className="eyebrow mb-2 block">Name</span><input name="name" required autoComplete="name" className={field} placeholder="Your name" /></label>
        <label className="block"><span className="eyebrow mb-2 block">Email</span><input name="email" type="email" required autoComplete="email" className={field} placeholder="you@company.com" /></label>
        <label className="block"><span className="eyebrow mb-2 block">Phone (optional)</span><input name="phone" type="tel" autoComplete="tel" className={field} placeholder="+91 98765 43210" /></label>
        <label className="block"><span className="eyebrow mb-2 block">What do you need built?</span><select name="type" defaultValue="" className={field}><option value="">Select…</option>{types.map((t) => <option key={t}>{t}</option>)}</select></label>
      </div>
      <label className="block"><span className="eyebrow mb-2 block">Goals, timeline, links</span><textarea name="message" required rows={5} className={field} placeholder="What should the software do for your business?" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={s === "sending"} className="btn btn-lg btn-accent disabled:opacity-60"><Mail /> {s === "sending" ? "Sending…" : "Send enquiry"}</button>
        <p id="form-status" role="status" aria-live="polite" className={`note ${s === "idle" || s === "sending" ? "!hidden" : ""}`}>
          {s === "sent" && "Thanks, we'll be in touch."}{s === "mailto" && "Your email app should open with the message ready to send."}{s === "error" && <span className="text-[#c0392b]">{err}</span>}
        </p>
      </div>
    </form>
  );
}
