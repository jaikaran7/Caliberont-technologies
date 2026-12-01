import { NextResponse } from "next/server";

const to = "info@schoolkiterp.com";
// must match the options in components/ContactForm.tsx
const TYPES = ["Mobile app", "ERP or enterprise software", "SaaS or cloud platform", "AI or intelligent automation", "Business process automation", "School ERP (SchoolKit)", "Not sure yet"];
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);

// best-effort per-IP limit (in-memory; use Upstash/edge middleware for a multi-instance deployment)
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), win = 10 * 60_000, max = 5;
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < win);
  recent.push(now); hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < win)) hits.delete(k);
  return recent.length > max;
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "Too many requests. Please try again later." }, { status: 429 });
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > 16_000) return NextResponse.json({ ok: false, error: "Message too large." }, { status: 413 });

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true, delivered: true }); // honeypot
  const name = clean(b.name, 100), email = clean(b.email, 200), phone = clean(b.phone, 40);
  const typeRaw = clean(b.type, 60), type = TYPES.includes(typeRaw) ? typeRaw : "";
  const message = String(b.message ?? "").trim().slice(0, 4000);
  if (name.length < 2) return NextResponse.json({ ok: false, error: "Please enter your name." }, { status: 422 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ ok: false, error: "Please enter a valid email." }, { status: 422 });
  if (phone && !/^[+()\-.\d\s]{5,40}$/.test(phone)) return NextResponse.json({ ok: false, error: "Please enter a valid phone number." }, { status: 422 });
  if (message.length < 10) return NextResponse.json({ ok: false, error: "Please tell us a little more (10+ characters)." }, { status: 422 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ ok: true, delivered: false });
  const from = process.env.CONTACT_FROM || "Caliberont Website <onboarding@resend.dev>";
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from, to: [process.env.CONTACT_TO || to], reply_to: email, subject: `New enquiry from ${name}${type ? ` · ${type}` : ""}`,
      html: `<p><b>Name:</b> ${esc(name)}</p><p><b>Email:</b> ${esc(email)}</p><p><b>Phone:</b> ${esc(phone) || "-"}</p><p><b>Project type:</b> ${esc(type) || "-"}</p><p>${esc(message).replace(/\n/g, "<br>")}</p>`,
    }),
  });
  if (!r.ok) return NextResponse.json({ ok: false, error: "Could not send right now. Please email us directly." }, { status: 502 });
  return NextResponse.json({ ok: true, delivered: true });
}
