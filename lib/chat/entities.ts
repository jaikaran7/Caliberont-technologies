import type { Normalized } from "./normalize";

export type EntityId =
  | "caliberont" | "schoolkit" | "mobile" | "erp" | "saas" | "cloud" | "website" | "landing" | "voice" | "whatsapp" | "automation" | "ai" | "project"
  | "vedha" | "hrms" | "intechroot" | "amglobal" | "imaginewalls" | "arusu";

export interface EntityDef {
  id: EntityId;
  label: string;
  kind: "company" | "service" | "product" | "generic";
  /** matched against the normalised sentence */
  re: RegExp;
  /** how specific the mention is: more specific entities win as the primary entity */
  rank: number;
  /** broader entity this one belongs to (landing page -> website) */
  parent?: EntityId;
}

export const ENTITIES: EntityDef[] = [
  { id: "schoolkit", label: "SchoolKit", kind: "product", rank: 4, parent: "erp", re: /\bschoolkit\b|\bschool (erp|management|software|system|app)\b|\berp for (a |my |our )?schools?\b|\bschools? erp\b/ },
  { id: "vedha", label: "Vedhaprem Mandi", kind: "product", rank: 4, re: /\bvedhaprem\b|\bvedha\b|\bmandi\b|\bonion trading\b/ },
  { id: "hrms", label: "the HRMS Portal", kind: "product", rank: 4, parent: "erp", re: /\bhrms\b|\bhr (portal|software|system|management)\b|\bpayroll\b/ },
  { id: "intechroot", label: "InTechRoot", kind: "product", rank: 4, re: /\bintechroot\b|\bin tech root\b/ },
  { id: "amglobal", label: "AM Global Packaging", kind: "product", rank: 4, re: /\bam global\b|\bamglobal\b|\bglobal packaging\b/ },
  { id: "imaginewalls", label: "Imagine Walls", kind: "product", rank: 4, re: /\bimagine walls\b|\bimaginewalls\b|\binterior design(er|ing)?\b/ },
  { id: "arusu", label: "Arusu Aus Garden Care", kind: "product", rank: 4, re: /\barusu\b|\bgarden care\b|\blandscaping\b/ },
  { id: "landing", label: "landing pages", kind: "service", rank: 3, parent: "website", re: /\blanding\b|\bone page\b|\bsingle page\b|\bportfolio (site|website)\b|\bsimple (site|website)\b|\bnormal (site|website)\b|\bbasic (site|website)\b/ },
  { id: "voice", label: "AI voice agents", kind: "service", rank: 3, parent: "ai", re: /\bvoice\b|\bivr\b|\b(call|phone) (bot|agent|assistant)s?\b|\banswer(ing)? (the )?(calls|phones?)\b/ },
  { id: "whatsapp", label: "WhatsApp automation", kind: "service", rank: 3, parent: "ai", re: /\bwhatsapp\b/ },
  { id: "mobile", label: "mobile app development", kind: "service", rank: 3, re: /\bmobile\b|\bandroid\b|\bios\b|\biphone\b|\bapp\b|\bsmartphone\b/ },
  { id: "erp", label: "custom ERP development", kind: "service", rank: 3, re: /\berp\b|\benterprise\b|\bbusiness management (software|system)\b|\bmanagement (software|system)\b|\binventory (software|system)\b|\bbilling (software|system)\b/ },
  { id: "saas", label: "SaaS development", kind: "service", rank: 3, re: /\bsaas\b|\bsubscription (software|platform|product)\b|\bsoftware as a service\b|\bmulti ?tenant\b/ },
  { id: "cloud", label: "cloud solutions", kind: "service", rank: 3, parent: "saas", re: /\bcloud\b/ },
  { id: "automation", label: "business automation", kind: "service", rank: 3, parent: "ai", re: /\bautomat(e|es|ed|ing|ion|ions)\b|\bworkflows?\b|\brepetitive\b|\bmanual (work|process|processes|tasks?)\b|\bbusiness process(es)?\b/ },
  { id: "ai", label: "AI solutions", kind: "service", rank: 2, re: /\bai\b|\bartificial intelligence\b|\bchatbot\b|\bmachine learning\b|\bllm\b/ },
  { id: "website", label: "website development", kind: "service", rank: 1, re: /\bwebsites?\b|\bweb (design|development|app|page|pages|developer)\b|\becommerce\b|\bonline (store|shop)\b/ },
  { id: "caliberont", label: "Caliberont", kind: "company", rank: 0, re: /\bcaliberont\b|\b(of|from|for|with|about|by|at|to) you\b|\byour (company|team|firm|business|prices?|pricing|rates|services?|products?)\b|\byou guys\b|\bprice of you\b/ },
  { id: "project", label: "a project", kind: "generic", rank: 0, re: /\bprojects?\b|\bsoftware\b|\bproduct\b|\bsolution\b/ },
];

export interface EntityHit { id: EntityId; index: number; }
export interface Entities {
  /** all entities mentioned, most specific first */
  all: EntityId[];
  /** the most specific explicitly mentioned entity, if any */
  primary?: EntityId;
  /** primary entity ignoring generic mentions ("project", "Caliberont") */
  topical?: EntityId;
}

const byId = Object.fromEntries(ENTITIES.map((e) => [e.id, e])) as Record<EntityId, EntityDef>;
export const entityDef = (id: EntityId) => byId[id];
export const isTopical = (id: EntityId) => byId[id].kind === "service" || byId[id].kind === "product";

export function detectEntities(n: Normalized): Entities {
  // "web app" and "website app" describe a website, not a mobile app
  const text = n.text.replace(/\bweb app(s|lication)?\b/g, "website").replace(/\b(erp|crm|saas) app(lication)?\b/g, "$1");
  const hits: (EntityHit & { rank: number })[] = [];
  for (const e of ENTITIES) {
    const m = e.re.exec(text);
    if (m) hits.push({ id: e.id, index: m.index, rank: e.rank });
  }
  // "school ERP" is SchoolKit; do not also report plain ERP unless asked for separately
  const ids = new Set(hits.map((h) => h.id));
  if (ids.has("schoolkit") && !/\berp\b/.test(text.replace(/\bschool(kit)? (erp|management)\b|\bschools? erp\b|\berp for (a |my |our )?schools?\b/g, ""))) ids.delete("erp");
  if (ids.has("website") && ids.has("landing")) { /* landing is the more specific form of website */ }
  const sorted = hits.filter((h) => ids.has(h.id)).sort((a, b) => b.rank - a.rank || a.index - b.index);
  const all = sorted.map((h) => h.id);
  return { all, primary: all[0], topical: all.find(isTopical) };
}

/** True when `a` equals `b` or `b` is a broader entity that `a` belongs to. */
export function entityFits(a: EntityId, b: EntityId): number {
  if (a === b) return 1;
  let p = byId[a].parent;
  while (p) { if (p === b) return 0.6; p = byId[p].parent; }
  return 0;
}
