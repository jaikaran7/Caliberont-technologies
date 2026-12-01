"use client";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/ui/bits";
import { IDENTITY, STARTERS, WELCOME, type ActionId } from "@/lib/chat/knowledge";
import { respond, actionList, initialState, type ChatState } from "@/lib/chat/matcher";

type Msg = { id: number; role: "user" | "bot"; text: string; actions?: ActionId[]; followUps?: string[] };
type Saved = { msgs: Msg[]; state: ChatState };
const KEY = "caliberont-cali-v1";
const MAX_MSGS = 60;

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function ActionLink({ a, onNavigate }: { a: ReturnType<typeof actionList>[number]; onNavigate: () => void }) {
  const cls = "inline-flex min-h-[40px] items-center rounded-full border-2 border-line bg-surface px-4 text-[12px] font-black uppercase tracking-[0.04em] transition-colors hover:bg-accent";
  if (a.href.startsWith("/")) return <Link href={a.href} onClick={onNavigate} className={cls}>{a.label}</Link>;
  return <a href={a.href} {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={cls}>{a.label}</a>;
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [chatState, setChatState] = useState<ChatState>(initialState);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const nextId = useRef(1);
  const [ready, setReady] = useState(false);
  const uid = useId();

  // restore the conversation for this browser session
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) { const s = JSON.parse(raw) as Saved; if (Array.isArray(s.msgs) && s.state && typeof s.state.seen === "object") { setMsgs(s.msgs); setChatState(s.state); nextId.current = Math.max(0, ...s.msgs.map((m) => m.id)) + 1; } }
    } catch { /* storage unavailable: start fresh */ }
    setReady(true);
    return () => clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(KEY, JSON.stringify({ msgs, state: chatState } satisfies Saved)); } catch { /* ignore */ }
  }, [msgs, chatState, ready]);

  const close = useCallback(() => { setOpen(false); trigger.current?.focus(); }, []);

  // open: focus the input; Escape closes; Tab stays inside the panel
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => input.current?.focus(), reduced() ? 0 : 280);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const f = [...panel.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),input:not([disabled])")].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!panel.current.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); };
  }, [open, close]);

  // keep the newest message in view
  useEffect(() => {
    const el = log.current; if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduced() || !open ? "auto" : "smooth" });
  }, [msgs, typing, open]);

  const ask = useCallback((q: string) => {
    const question = q.trim().slice(0, 300);
    if (!question || typing) return;
    const r = respond(question, chatState);
    setMsgs((m) => [...m, { id: nextId.current++, role: "user" as const, text: question }].slice(-MAX_MSGS));
    setText(""); setTyping(true);
    timer.current = setTimeout(() => {
      setMsgs((m) => [...m, { id: nextId.current++, role: "bot" as const, text: r.text, actions: r.actions, followUps: r.followUps }].slice(-MAX_MSGS));
      setChatState(r.state); setTyping(false);
    }, reduced() ? 0 : 550);
  }, [chatState, typing]);

  const reset = () => {
    clearTimeout(timer.current);
    setMsgs([]); setChatState(initialState()); setTyping(false); setText("");
    try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
    input.current?.focus();
  };

  const lastBot = [...msgs].reverse().find((m) => m.role === "bot")?.id;
  const iconBtn = "grid h-11 w-11 place-items-center rounded-full border-2 border-line bg-surface transition-colors hover:bg-accent disabled:opacity-40 disabled:hover:bg-surface";

  return (
    <>
      <button ref={trigger} type="button" onClick={() => setOpen(true)} aria-label="Open chat with Cali" aria-expanded={open} aria-controls={uid}
        tabIndex={open ? -1 : 0}
        className={`fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-[14px] font-black uppercase tracking-wider shadow-[4px_4px_0_rgba(8,8,8,0.22)] transition-transform hover:-translate-y-0.5 ${open ? "pointer-events-none opacity-0" : ""}`}>
        <LogoMark className="h-[18px] w-auto" />Ask Cali
        <span className="relative flex h-2.5 w-2.5"><span className="ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" /></span>
      </button>

      <div onClick={close} aria-hidden className={`fixed inset-0 z-[60] bg-[#080808]/45 transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none invisible opacity-0 [transition:opacity_.3s,visibility_0s_.3s]"}`} />

      <div id={uid} ref={panel} role="dialog" aria-modal="true" aria-labelledby={`${uid}-t`} aria-hidden={!open}
        className={`fixed inset-y-0 right-0 z-[61] flex h-[100dvh] w-full flex-col border-l-2 border-line bg-bg shadow-[-8px_0_0_rgba(8,8,8,0.15)] sm:w-[440px] ${open ? "translate-x-0 transition-transform duration-[450ms] ease-[cubic-bezier(.16,1,.3,1)]" : "invisible translate-x-full [transition:transform_.4s_cubic-bezier(.16,1,.3,1),visibility_0s_.4s]"}`}>
        <header className="flex items-start gap-3 border-b-2 border-line px-5 pb-4 pt-5">
          <div className="grid h-12 w-12 flex-none place-items-center rounded-[14px] border-2 border-line bg-surface shadow-[3px_3px_0_rgba(8,8,8,0.18)]"><LogoMark className="h-6 w-auto" /></div>
          <div className="min-w-0 flex-1">
            <h2 id={`${uid}-t`} className="t-h3 !leading-6">{IDENTITY.name}</h2>
            <p className="script text-[20px] leading-5 text-ink/75">{IDENTITY.subtitle}</p>
            <p className="eyebrow mt-2 flex items-center gap-2 !text-[10px] !tracking-[0.14em] text-muted"><span className="h-2 w-2 flex-none rounded-full bg-accent" aria-hidden />{IDENTITY.status}</p>
          </div>
          <div className="flex flex-none gap-2">
            <button type="button" onClick={reset} disabled={!msgs.length && !typing} aria-label="Reset conversation" title="Reset conversation" className={iconBtn}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
            </button>
            <button type="button" onClick={close} aria-label="Close chat" className={iconBtn}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
        </header>

        <div ref={log} role="log" aria-live="polite" aria-label="Conversation" className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5">
          <div className="desk-in max-w-[92%] rounded-[18px] rounded-tl-md border-2 border-line bg-surface p-4 text-[15px] leading-6 shadow-[3px_3px_0_rgba(8,8,8,0.15)]">{WELCOME}</div>

          {!msgs.length && (
            <div className="desk-in pt-1">
              <p className="eyebrow mb-3 text-muted">Try asking</p>
              <ul className="space-y-3">
                {STARTERS.map((q, i) => (
                  <li key={q}><button type="button" onClick={() => ask(q)} className="flex w-full items-baseline gap-3 rounded-2xl border-2 border-line bg-surface px-4 py-3 text-left text-[15px] font-bold leading-6 shadow-[3px_3px_0_rgba(8,8,8,0.15)] transition-all hover:-translate-y-0.5 hover:bg-accent/25">
                    <span className="script text-[22px] leading-none text-accent">0{i + 1}</span><span>{q}</span></button></li>
                ))}
              </ul>
            </div>
          )}

          {msgs.map((m) => m.role === "user" ? (
            <div key={m.id} className="desk-in flex justify-end"><p className="max-w-[85%] break-words rounded-[18px] rounded-tr-md border-2 border-line bg-ink px-4 py-3 text-[15px] leading-6 text-bg">{m.text}</p></div>
          ) : (
            <div key={m.id} className="desk-in space-y-3">
              <p className="max-w-[92%] whitespace-pre-line break-words rounded-[18px] rounded-tl-md border-2 border-line bg-surface p-4 text-[15px] leading-6 shadow-[3px_3px_0_rgba(8,8,8,0.15)]">{m.text}</p>
              {!!m.actions?.length && <div className="flex flex-wrap gap-2">{actionList(m.actions).map((a) => <ActionLink key={a.id} a={a} onNavigate={close} />)}</div>}
              {m.id === lastBot && !typing && !!m.followUps?.length && (
                <div className="flex flex-wrap gap-2" aria-label="Suggested questions">
                  {m.followUps.map((q) => <button key={q} type="button" onClick={() => ask(q)} className="rounded-full border-2 border-line px-3 py-1.5 text-left text-[13px] font-bold leading-5 transition-colors hover:bg-accent/30">{q}</button>)}
                </div>
              )}
            </div>
          ))}

          {typing && <div className="desk-in flex w-fit items-center gap-1.5 rounded-[18px] rounded-tl-md border-2 border-line bg-surface px-4 py-4" role="status" aria-label="Cali is typing"><span className="desk-dot" /><span className="desk-dot [animation-delay:.15s]" /><span className="desk-dot [animation-delay:.3s]" /></div>}
        </div>

        <div className="border-t-2 border-line bg-bg px-5 pb-4 pt-4">
          <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex items-center gap-2">
            <label htmlFor={`${uid}-i`} className="sr-only">Ask Cali about Caliberont</label>
            <input id={`${uid}-i`} ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={300} autoComplete="off" placeholder={IDENTITY.placeholder}
              className="min-w-0 flex-1 rounded-2xl border-2 border-line bg-surface px-4 py-3 text-[16px] outline-none transition-shadow duration-150 placeholder:text-muted/60 focus:shadow-[4px_4px_0_var(--accent)]" />
            <button type="submit" disabled={!text.trim() || typing} aria-label="Send message" className="grid h-12 w-12 flex-none place-items-center rounded-full border-2 border-line bg-ink text-bg transition-opacity disabled:opacity-40">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V5M5 12l7-7 7 7" /></svg>
            </button>
          </form>
          <p className="note mt-3 !text-[17px] !leading-5">{IDENTITY.footer}</p>
        </div>
      </div>
    </>
  );
}
