"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { LaunchSound } from "@/lib/launch/sound";
import Film, { type Script, type Media } from "@/components/launch/Film";

type Phase = "pin" | "verifying" | "film";

// The neutral entry. It shows a date, a PIN field and a button, nothing else: no brand, no hint of
// what follows. Everything personal (script, photographs, music) is fetched only after a correct PIN.
export default function Chapter({ rehearsal }: { rehearsal: boolean }) {
  const [phase, setPhase] = useState<Phase>("pin");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [muted, setMuted] = useState(false);
  const [film, setFilm] = useState<{ script: Script; media: Media } | null>(null);
  const sound = useRef<LaunchSound | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const busy = useRef(false);
  const startAt = useRef(0);

  useEffect(() => { sound.current = new LaunchSound(); input.current?.focus(); }, []);

  const toggleMute = () => { const m = !muted; setMuted(m); sound.current?.setMuted(m); };

  /** After the PIN, fetch the private film (script, photographs, clip, both music tracks) with the one-time session cookie. */
  const loadFilm = useCallback(async () => {
    try {
      const get = (n: string) => fetch(`/api/launch/media/${n}`, { cache: "no-store", credentials: "same-origin" });
      const names = ["araku", "friends", "cake", "sk1", "sk2"];
      const [sr, cr, a1, a2, ...imgR] = await Promise.all([get("script"), get("clip"), get("audio"), get("audio2"), ...names.map(get)]);
      if (!sr.ok || !a1.ok || !a2.ok) return null;
      const script = (await sr.json()) as Script;
      const imgs: Record<string, string> = {};
      for (let i = 0; i < names.length; i++) if (imgR[i].ok) imgs[names[i]] = URL.createObjectURL(await imgR[i].blob());
      const clipUrl = cr.ok ? URL.createObjectURL(await cr.blob()) : null;
      await sound.current!.resume();
      await sound.current!.loadMusic(await a1.arrayBuffer(), 1);
      await sound.current!.loadMusic(await a2.arrayBuffer(), 2);
      return { script, media: { imgs, clipUrl } };
    } catch { return null; }
  }, []);

  const submit = useCallback(async (value: string) => {
    if (busy.current) return;
    if (!/^\d{6}$/.test(value)) { setError("Enter the six-digit PIN."); input.current?.focus(); return; }
    busy.current = true; setError("");
    sound.current?.unlock(); // created inside the click/keypress so the browser allows audio later
    setPhase("verifying");
    let result: { ok?: boolean; launched?: boolean; rehearsal?: boolean; error?: string; retryAfter?: number } = {};
    let status = 0;
    try {
      const res = await fetch("/api/launch/verify", { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin: value }) });
      status = res.status; result = await res.json().catch(() => ({}));
    } catch { status = 0; }
    if (status === 200 && result.ok) {
      if (result.launched) { location.replace("/"); return; }
      if (result.rehearsal) { const t = Number(new URLSearchParams(location.search).get("t")); if (t > 0) startAt.current = t; } // rehearsal-only fast-forward
      const loaded = await loadFilm();
      if (loaded) { setFilm(loaded); setPhase("film"); return; }
      setError("Unavailable. Try again."); // nothing was launched
    } else if (status === 429) { const m = Math.max(1, Math.ceil((result.retryAfter ?? 900) / 60)); setError(`Too many attempts. Try again in ${m} minute${m > 1 ? "s" : ""}.`); }
    else if (status === 403 && result.error === "not_yet") setError("Not yet.");
    else if (status === 401) setError("Incorrect PIN.");
    else if (status === 503 || status === 0) setError("Unavailable. Try again.");
    else setError("Enter the six-digit PIN.");
    busy.current = false; setPhase("pin"); setPin("");
    setTimeout(() => input.current?.focus(), 60);
  }, [loadFilm]);

  /** Called by the film at the logo reveal. Resolves with the server's verdict. */
  const activate = useCallback(async (): Promise<{ ok: boolean; redirect?: string }> => {
    try {
      const res = await fetch("/api/launch/activate", { method: "POST", cache: "no-store", credentials: "same-origin" });
      const j = await res.json().catch(() => ({}));
      return res.status === 200 && j.ok === true ? { ok: true, redirect: j.redirect } : { ok: false };
    } catch { return { ok: false }; }
  }, []);

  if (phase === "film" && film) {
    return (
      <div className="on-dark relative min-h-[100dvh] overflow-hidden" style={{ background: "#080808" }}>
        <Film script={film.script} media={film.media} sound={sound.current!} muted={muted} onToggleMute={toggleMute} onActivate={activate}
          onDone={(to) => { location.replace(to || "/"); }} startAt={rehearsal ? startAt.current : 0} />
      </div>
    );
  }

  const verifying = phase === "verifying";
  return (
    <main className="on-dark grid min-h-[100dvh] place-items-center px-6" style={{ background: "#080808", color: "#f1ece5" }}>
      <form className="grid w-full max-w-[380px] justify-items-center gap-7 text-center" onSubmit={(e) => { e.preventDefault(); void submit(pin); }} noValidate>
        <h1 className="m-0 whitespace-nowrap text-[clamp(20px,6.4vw,32px)] font-light tracking-[0.18em] tabular-nums">04 / 12 / 2026</h1>
        <label htmlFor="pin" className="m-0 text-[13px] font-medium uppercase tracking-[0.3em] text-[#f1ece5]/60">Enter PIN</label>
        <input ref={input} id="pin" name="pin" type="password" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={6} value={pin} disabled={verifying}
          onChange={(e) => { setPin(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }}
          className="h-14 w-full rounded-xl border-2 border-[#f1ece5]/30 bg-transparent text-center text-2xl tracking-[0.5em] text-[#f1ece5] outline-none transition-colors focus:border-[#f1ece5]/80" aria-label="PIN" />
        <button type="submit" disabled={verifying} className="h-12 w-full rounded-full border-2 border-[#f1ece5]/40 bg-transparent text-sm font-semibold uppercase tracking-[0.2em] text-[#f1ece5] transition-colors hover:bg-[#f1ece5] hover:text-[#080808] disabled:opacity-50">
          {verifying ? "…" : "Continue →"}
        </button>
        <p className="m-0 min-h-[20px] text-[13px] text-[#ff8a80]" aria-live="polite">{error}</p>
      </form>
    </main>
  );
}
