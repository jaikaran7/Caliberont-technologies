import { NextResponse } from "next/server";

const to = "info@schoolkiterp.com";
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  const name = String(b.name ?? "").trim(), email = String(b.email ?? "").trim(), phone = String(b.phone ?? "").trim();
  const type = String(b.type ?? "").trim(), message = String(b.message ?? "").trim();
  if (b.website) return NextResponse.json({ ok: true, delivered: true }); // honeypot
  if (name.length < 2 || name.length > 100) return NextResponse.json({ ok: false, error: "Please enter your name." }, { status: 422 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) return NextResponse.json({ ok: false, error: "Please enter a valid email." }, { status: 422 });
  if (message.length < 10 || message.length > 4000) return NextResponse.json({ ok: false, error: "Please tell us a little more (10+ characters)." }, { status: 422 });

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
