/** Pure helpers for how Cali sounds: what is said aloud and which voice says it. No browser APIs, so they are unit tested. */

export interface VoiceLike { name: string; lang: string; localService: boolean }

/** Turn an answer into something short and natural to say (and show as the caption). Contact details stay on screen. */
export function toSpeech(text: string): string {
  const t = text.replace(/[*_#`>]/g, "").replace(/&/g, " and ")
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "the email on screen")
    .replace(/(?:https?:\/\/|www\.)\S+/g, "the link on screen")
    .replace(/\+?\d[\d\s-]{7,}\d/g, "the number on screen")
    .replace(/\s*\n+\s*/g, ". ").replace(/\s+/g, " ").trim();
  const parts = t.match(/[^.!?]+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [t];
  let out = "";
  for (const p of parts) {
    const next = out ? `${out} ${p}` : p;
    if (out && (next.length > 150 || out.split(/(?<=[.!?])\s/).length >= 2)) break;
    out = next;
  }
  return out || t;
}

/** Spelling hints so the speech engine pronounces business terms sensibly. The caption keeps the normal spelling. */
export function pronounce(text: string): string {
  return text
    .replace(/\bSchoolKit\b/g, "School Kit")
    .replace(/\bCaliberont\b/g, "Caliberont")
    .replace(/\bERP\b/g, "E R P")
    .replace(/\bHRMS\b/g, "H R M S")
    .replace(/\bSaaS\b/g, "Sass")
    .replace(/\bIVR\b/g, "I V R")
    .replace(/\bUI\b/g, "U I")
    .replace(/(\d+)\+/g, "more than $1")
    .replace(/\be\.g\./gi, "for example")
    .replace(/\bi\.e\./gi, "that is");
}

/** Lower is better. Prefers local, natural-sounding English voices; Indian English first when installed. */
const NOVELTY = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox)\b/i;
const FEMALE = /veena|lekha|neerja|heera|samantha|karen|moira|serena|tessa|zira|aria|jenny|libby|female|susan|fiona|kate/i;
const NATURAL = /premium|enhanced|natural|neural|siri/i;

export function voiceScore(v: VoiceLike, role: "cali" | "visitor" = "cali"): number {
  if (!/^en([-_]|$)/i.test(v.lang) || NOVELTY.test(v.name)) return 1000;
  let s = 100;
  if (/^en[-_]IN$/i.test(v.lang)) s -= 40;
  else if (/^en[-_](GB|AU|US|ZA|IE)$/i.test(v.lang)) s -= 15;
  if (v.localService) s -= 30;
  if (NATURAL.test(v.name)) s -= 15;
  const female = FEMALE.test(v.name);
  if (role === "cali" ? female : !female) s -= 8;
  return s;
}

/** Best voice for a role, stable for the same voice list. `avoid` keeps the visitor voice different from Cali's. */
export function chooseVoice<T extends VoiceLike>(voices: T[], role: "cali" | "visitor" = "cali", avoid?: T | null): T | null {
  const ranked = voices.map((v, i) => ({ v, s: voiceScore(v, role) + (avoid && v.name === avoid.name ? 500 : 0), i }))
    .filter((x) => x.s < 1000).sort((a, b) => a.s - b.s || a.i - b.i);
  return ranked[0]?.v ?? null;
}
