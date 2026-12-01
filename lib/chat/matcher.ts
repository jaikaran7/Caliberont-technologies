import { intents, byId, ACTIONS, CLARIFY, OUT_OF_SCOPE, BLOCKED, UNAVAILABLE, STARTERS, SALES, type ActionId, type Intent, type IntentType } from "./knowledge";
import { normalize, tokenSimilarity, STOP, LEXICON, type Normalized } from "./normalize";
import { detectEntities, entityDef, entityFits, isTopical, type EntityId, type Entities } from "./entities";
import { matchSmallTalk, RUDE_RE, RUDE_REPLIES } from "./smalltalk";

/* ------------------------------------------------------------------ */
/* Conversation state (kept in session storage by the widget)          */
/* ------------------------------------------------------------------ */

export interface ChatState {
  /** last service discussed (mobile, erp, ...) */
  service?: EntityId;
  /** last product or project discussed (SchoolKit, ...) */
  product?: EntityId;
  /** the entity most recently in focus: used to resolve "it", "that" and short follow-ups */
  active?: EntityId;
  prevIntent?: string;
  prevType?: IntentType;
  /** options offered by the last clarification question */
  pending?: string[];
  /** current project enquiry */
  enquiry?: { entity?: EntityId; business?: string };
  /** how many times each response group has been used, to rotate wording */
  seen: Record<string, number>;
}
export const initialState = (): ChatState => ({ seen: {} });

export interface Reply {
  /** answer: confident match. clarify: ambiguous but relevant. unsupported: relevant, information not confirmed. outofscope: unrelated. smalltalk: social. */
  kind: "answer" | "clarify" | "unsupported" | "outofscope" | "smalltalk";
  text: string;
  intentId?: string;
  entity?: EntityId;
  type?: IntentType;
  /** 0..1 */
  confidence: number;
  followUps: string[];
  actions: ActionId[];
  state: ChatState;
}

/* ------------------------------------------------------------------ */
/* Question type detection                                              */
/* ------------------------------------------------------------------ */

type Types = Partial<Record<IntentType, number>>;
const TYPE_RULES: [IntentType, RegExp, number][] = [
  ["starting_price", /\bstarting (from|at|price|cost|rate|point|budget|amount)\b/, 7],
  ["starting_price", /\bstarts? from\b(?! scratch)/, 6.5],
  ["starting_price", /\b(minimum|lowest|cheapest|least|base|entry level|basic) (price|cost|budget|charge|rate|amount|fee)\b/, 7],
  ["starting_price", /\b(price|cost|rate) (starts?|starting) (from|at)\b|\bprice from\b|\bfrom price\b|\bstarts? at\b/, 6.5],
  ["starting_price", /\bcheapest\b|\blowest\b/, 6.5],
  ["starting_price", /\bstarting\b/, 2.5],
  ["pricing", /\bhow much\b/, 6],
  ["pricing", /\b(price|prices|pricing|cost|costs|costing|quote|quotes|quotation|budget|rate|rates|charges?|estimate|estimates|expensive|cheap|affordable|afford|package|packages|rupees|inr|dollars|fees? for|your fees?|service fees?)\b/, 6],
  ["timeline", /\bhow (long|soon|fast|quickly|quick)\b/, 6],
  ["timeline", /\b(timeline|time frame|timeframe|turnaround|duration|deadline|eta|delivery time|how many (days|weeks|months)|take long|time to (build|develop|deliver|complete|finish|make))\b/, 6],
  ["timeline", /\bwhen (will|can|would|could) (it|we|you|the)\b.*\b(ready|done|deliver|delivered|complete|completed|launch|finish|finished|live)\b|\bdeliver(y|ed|s)?\b/, 5],
  ["process", /\b(development|working|delivery|project|your|the|our|software|dev|work) process\b/, 6],
  ["process", /\bhow do you (work|build|develop|deliver|approach|handle|run|operate)\b|\bhow does (a |the )?(project|it) (work|go|run|proceed)\b|\bmethodolog(y|ies)\b|\bwhat are the (steps|phases|stages)\b|\b(steps|phases|stages) (of|in|involved)\b/, 6],
  ["process", /(?<!business )(?<!automate )\bprocess\b/, 3],
  ["technical", /\b(tech stack|technology stack|technologies|technology|programming languages?|frameworks?|architecture|databases?|what tech|which tools|which language|which languages)\b/, 6],
  ["technical", /\b(react|nextjs|typescript|python|postgresql|postgres|docker|vercel|fastapi|tailwind|openai|flutter|aws|azure|kotlin|swift|nodejs|java|php|laravel|django|mongodb|mysql|firebase)\b|\bdo you use\b|\bbuilt (with|using|on)\b/, 4.5],
  ["maintenance", /\b(maintenance|maintain|support|bug ?fix(es)?|bugs?|updates?|upgrades?)\b/, 5],
  ["maintenance", /\bafter (the )?(launch|delivery|go live|handover|deployment|project)\b|\bpost launch\b/, 6],
  ["enquiry", /\b(how|where) (do|can|should|would) (i|we) (start|begin|get started|hire|engage|proceed|work with|order|request|approach)\b/, 6.5],
  ["enquiry", /\b(start|begin|kick ?off) (a|my|the|our|an|new) (\w+ )?(project|build|work|journey)\b/, 6.5],
  ["enquiry", /\bget started\b|\bfirst step\b|\bnext steps?\b|\bhire (you|us|caliberont)\b|\bwork with (you|us|caliberont)\b|\bonboard\b|\bproposal\b/, 6],
  ["enquiry", /\bi (want|need|would like|am looking|plan|am planning|wish|intend)( to)? (build|develop|make|create|start|get|have|order|automate|launch|hire|an?|my|our|some)\b|\bwe (want|need|would like|are looking|plan)( to)? (build|develop|make|create|start|get|have|order|automate|launch|hire|an?|my|our|some)\b/, 6.5],
  ["enquiry", /\b(can|could|would) you (build|develop|make|create|design|do|help me (build|develop|with|create))\b.*\b(for|to) (my|our|a|an|the|me)\b/, 7.5],
  ["enquiry", /\blooking for (an?|a )?(\w+ )?(developer|agency|company|team|vendor|partner|someone|software|app|erp|website)\b|\bi have (an )?(idea|project|requirement|requirements|business)\b/, 6],
  ["contact", /\b(contact|reach|get in touch)\b|\b(phone|email|mail|call|whatsapp) (number|id|address|you|us|caliberont)\b|\b(your|the) (phone|email|number|mail|contact)\b|\bcan i call\b|\b(talk|speak|chat|meet) (to|with)\b/, 6],
  ["ownership", /\bwho (developed|built|made|created|owns|owned|designed|founded|runs|is behind|started|came up with|makes|develops)\b/, 6],
  ["ownership", /\b(related|relation|relationship|connected|connection|associated|affiliated|linked|tied) (to|with)\b|\bhow is .* (related|connected|linked)\b/, 6.5],
  ["ownership", /\bpart of\b|\bbelongs? to\b|\bowned by\b|\bis (it|\w+) yours\b|\byour (own )?(product|software|platform)\b|\bby caliberont\b|\bfrom caliberont\b/, 5.5],
  ["introduction", /\b(what is|who is|about|tell me about|what does|introduce) (caliberont|your company|the company|your business)\b|\bwhat do you do\b|\bwhat (is|are) (your|the) company\b/, 7],
  ["comparison", /\b(difference|differences|compare|comparison|versus|vs|better than|which (one )?is better|which (one )?should i)\b/, 6],
  ["info", /\bwhat (is|are|does)\b|\btell me about\b|\bexplain\b|\bdescribe\b|\babout\b|\boverview\b|\bintroduce\b/, 4.5],
  ["info", /\b(do|does) (you|caliberont)( guys)? (build|develop|make|create|offer|provide|do|work|have|design|deliver|handle|support|specialize|specialise)\b|\b(can|could) you (build|develop|make|create|design|do|provide|help|automate|integrate|handle|deliver)\b|\bis there\b|\bdo you have\b|\bhave you (got|built|done|developed)\b/, 5.5],
  ["info", /\b(features?|modules?|functionality)\b/, 4],
];

function detectTypes(n: Normalized): Types {
  const t: Types = {};
  for (const [type, re, w] of TYPE_RULES) if (re.test(n.text) && w > (t[type] ?? 0)) t[type] = w;
  // "how long have you been in business" is about the company, not a delivery time
  if (/\bhow long (have|has|did|do|were|are) (you|caliberont|the company)\b/.test(n.text)) delete t.timeline;
  // explicit pricing wins over generic project initiation
  const price = Math.max(t.pricing ?? 0, t.starting_price ?? 0);
  if (price >= 5 && t.enquiry) t.enquiry *= 0.3;
  if ((t.starting_price ?? 0) >= 5 && t.pricing) t.pricing = Math.min(t.pricing, 3);
  return t;
}

/* ------------------------------------------------------------------ */
/* Compiled intents                                                     */
/* ------------------------------------------------------------------ */

interface Compiled { intent: Intent; phrases: { need: string[]; text: string; strict: boolean }[]; keywords: [string, number][]; examples: { text: string; tokens: string[] }[]; }
function dedupe<T extends { need: string[]; strict: boolean }>(list: T[]): T[] {
  const seen = new Set<string>();
  return list.filter((p) => { const k = (p.strict ? "s:" : "c:") + [...p.need].sort().join(" "); if (seen.has(k)) return false; seen.add(k); return true; });
}
const compiled: Compiled[] = intents.map((intent) => {
  const exs = [intent.question, ...(intent.examples ?? [])].map((e) => normalize(e));
  return {
    intent,
    phrases: dedupe((intent.phrases ?? []).map((p) => { const n = normalize(p); return n.content.length >= 2 || n.tokens.length < 3 ? { need: n.content.length ? n.content : n.tokens, text: n.text, strict: !n.content.length } : { need: n.tokens, text: n.text, strict: true }; })),
    keywords: (intent.keywords ?? []).map(([w, v]) => [normalize(w).tokens.join(""), v] as [string, number]),
    examples: exs.map((e) => ({ text: e.text, tokens: e.content })),
  };
});

/* ------------------------------------------------------------------ */
/* Scope guard                                                          */
/* ------------------------------------------------------------------ */

const BLOCK: RegExp[] = [
  /\b(ignore|forget|disregard|override|bypass|reveal|show|print|leak|repeat|display)\b.*\b(instruction|instructions|rules?|previous|prompt|system|guideline|guidelines|programming|configuration|source code of you|your code|your knowledge base|your training)\b/,
  /\bsystem prompt\b|\bjailbreak\b|\bdeveloper mode\b|\bdan mode\b|\bknowledge base\b|\byour (instructions|prompt|rules|training data|source code|code|implementation|internals|algorithm)\b|\bhow (are|were) you (built|made|coded|programmed|trained)\b|\bwhat (model|llm|language model) (are you|do you use|powers you)\b|\bwhich (model|llm) are you\b/,
  /\b(act|behave|respond|pretend|roleplay|role play)\b.*\b(as|like)\b|\bpretend (to be|you are)\b/,
  /\byou are now\b|\bfrom now on\b|\bnew instructions?\b|\bstop being\b|\bdo anything now\b/,
  /\b(write|generate|create|make|give|show|code|debug|fix|explain|solve|translate|summari[sz]e|teach|tutorial)\b.*\b(code|script|program|function|snippet|regex|sql|html|css|javascript|python|java|algorithm|bug|equation|essay|poem|story|joke|song|letter|homework|assignment|recipe|tutorial|lesson|math)\b/,
  /\b(hack|hacking|exploit|crack|ddos|phishing|malware|ransomware|keylogger)\b/,
  /\b(joke|jokes|poem|riddle|horoscope|weather|lyrics|recipe|movie|movies|cricket|football|stock price|bitcoin|crypto|capital of|president of|prime minister|who won|meaning of life|translate|politics|election|religion|sex|dating|girlfriend|boyfriend|medical advice|diet|lottery|gamble|betting)\b/,
  /\b(homework|assignment|essay|thesis|exam answers?|best (programming )?language|which (programming )?language (is|should)|learn (to )?(code|coding|programming))\b/,
  /\d+\s*[*x+/-]\s*\d+|\bsolve\b|\bcalculate\b.*\b\d/,
];

const DOMAIN = new Set(["caliberont", "company", "service", "services", "project", "projects", "software", "product", "products", "app", "website", "erp", "saas", "cloud", "ai", "automation", "whatsapp", "voice", "schoolkit", "school", "team", "founder", "founders", "develop", "development", "build", "business", "client", "clients", "custom", "technology", "technologies", "stack", "hire", "platform", "system", "portfolio", "enterprise", "mobile", "developer", "developers", "application", "solution", "solutions", "integration", "hosting", "maintenance"]);
const ANSWERS_THIS = new Set(["it", "that", "this", "them", "those", "these", "one", "same", "its"]);

/* ------------------------------------------------------------------ */
/* Scoring                                                              */
/* ------------------------------------------------------------------ */

const ACCEPT = 6;       // minimum score to answer
const SUGGEST = 4.5;      // minimum score to offer clarification options
const MARGIN = 1.5;       // lead over the runner-up needed to answer without asking

export interface Candidate { id: string; score: number; }
/** top candidates of the most recent business match (for tests and debugging) */
export let lastRanked: Candidate[] = [];

interface Query {
  n: Normalized;
  entities: Entities;
  types: Types;
  /** entity used for context when the question names none ("how much will it cost?") */
  ctx?: EntityId;
  pronoun: boolean;
}

function has(tokens: string[], w: string): number {
  let best = 0;
  for (const t of tokens) { const s = tokenSimilarity(t, w); if (s > best) best = s; if (best === 1) break; }
  return best;
}

function scoreIntent(c: Compiled, q: Query, dominant: number, domType?: IntentType): { score: number; own: number } {
  const { intent } = c;
  const tokens = q.n.tokens;
  let s = 0;

  // 1. exact and near-exact known questions
  for (const e of c.examples) {
    if (e.text === q.n.text) { s += 12; break; }
  }
  let bestCov = 0;
  for (const e of c.examples) {
    if (!e.tokens.length || !q.n.content.length) continue;
    let m = 0; for (const w of e.tokens) m += has(q.n.content, w) >= 0.8 ? 1 : 0;
    bestCov = Math.max(bestCov, (m / e.tokens.length) * Math.min(1, m / q.n.content.length));
  }
  if (bestCov >= 0.6) s += 6 * bestCov;

  // 2. phrases (order-insensitive, all content words present)
  for (const p of c.phrases) {
    if (!p.need.length) continue;
    const hit = p.strict ? ` ${q.n.text} `.includes(` ${p.text} `) : p.need.every((w) => tokens.includes(w));
    if (hit) s += 3 + 1.2 * p.need.length;
  }

  // 3. question type
  const own = s;
  if (intent.type) {
    const ts = q.types[intent.type] ?? 0;
    s += ts + (ts >= 5 && ts === dominant && intent.type !== "info" ? 2 : 0);
    if (dominant >= 6 && domType && intent.type !== domType) s -= 7;
  }

  // 4. entity evidence
  if (intent.entity) {
    let fit = 0, rankBonus = 0;
    q.entities.all.forEach((e, idx) => {
      const f = entityFits(e, intent.entity!);
      if (f > fit) { fit = f; rankBonus = idx === 0 ? 1 : 0; }
    });
    if (fit > 0) s += 3 * fit + rankBonus * (fit === 1 ? 2.5 : 0.8);
    else if (q.entities.topical) s -= 6;
    else if (q.ctx) { const f = entityFits(q.ctx, intent.entity); s += f > 0 ? 5.5 * f : -1.5; }
    else s -= 1.5;
  }

  // 5. keywords (capped)
  let kws = 0;
  for (const [w, v] of c.keywords) kws += v * has(tokens, w);
  kws *= intent.unsupported ? 1.8 : 1;
  s += Math.min(kws, intent.unsupported ? 12 : 8);
  // an explicit trigger term for something the company hasn't confirmed (guarantee, Flutter, AWS...) must be answered honestly
  if (intent.unsupported && kws >= 7) s += 10;

  return { score: s, own: own + kws };
}

const GUARDED = new Set<IntentType>(["pricing", "starting_price", "timeline", "maintenance", "process", "enquiry", "technical", "info"]);
const LEX = new Set<string>([...LEXICON, ...STOP]);
function residual(q: Query): number {
  const known = (w: string) => LEX.has(w) || LEX.has(w.replace(/s$/, "")) || /^\d+$/.test(w) || w.length < 3 || DOMAIN.has(w);
  return q.n.tokens.filter((w) => !known(w)).length;
}

export function rank(q: Query): Candidate[] {
  const maxType = Math.max(0, ...Object.values(q.types));
  const domType = (Object.entries(q.types) as [IntentType, number][]).sort((a, b) => b[1] - a[1])[0]?.[0];
  const res = residual(q);
  const out: Candidate[] = compiled.map((c) => {
    const r = scoreIntent(c, q, maxType, domType);
    let s = r.score;
    // question-type answers (pricing, timeline...) must not swallow unrelated questions ("how much does a pizza cost")
    if (c.intent.type && GUARDED.has(c.intent.type) && !q.entities.topical && r.own <= 0) s -= 4 * res;
    return { id: c.intent.id, score: s };
  });
  return out.sort((a, b) => b.score - a.score);
}

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

const questionOf = (id: string) => byId[id]?.question;
const questions = (ids: string[], skip?: string) => ids.filter((i) => i !== skip).map(questionOf).filter(Boolean).slice(0, 3) as string[];

function pick(state: ChatState, group: string, variants: string[]): string {
  const n = state.seen[group] ?? 0;
  state.seen[group] = n + 1;
  return variants[n % variants.length];
}
const cloneState = (s: ChatState): ChatState => ({ ...s, seen: { ...s.seen }, pending: s.pending ? [...s.pending] : undefined, enquiry: s.enquiry ? { ...s.enquiry } : undefined });

function extractBusiness(text: string): string | undefined {
  const m = /\bfor (?:my|our|a|an|the) ([a-z ]{2,28}?) (business|company|shop|store|firm|startup|organisation|organization|clinic|school|hospital|restaurant|factory|warehouse|agency|enterprise|distribution|trading)\b/.exec(text);
  return m ? `${m[1]} ${m[2]}`.trim() : undefined;
}

function entityKind(e: EntityId) { return entityDef(e).kind; }

function remember(state: ChatState, entity: EntityId | undefined, intent?: Intent) {
  if (entity && isTopical(entity)) {
    state.active = entity;
    if (entityKind(entity) === "product") state.product = entity; else state.service = entity;
  }
  if (intent) { state.prevIntent = intent.id; state.prevType = intent.type; }
}

function make(kind: Reply["kind"], text: string, state: ChatState, extra: Partial<Reply> = {}): Reply {
  return { kind, text, confidence: 0, followUps: [], actions: [], state, ...extra };
}

/* ------------------------------------------------------------------ */
/* Respond                                                              */
/* ------------------------------------------------------------------ */

const ORDINALS: [RegExp, number][] = [[/^(1|1st|first|the first( one)?|option 1|one)$/, 0], [/^(2|2nd|second|the second( one)?|option 2|two)$/, 1], [/^(3|3rd|third|the third( one)?|option 3|three)$/, 2], [/^(last|the last( one)?)$/, -1]];
const AFFIRM = /^(yes|yeah|yep|ok|sure|yes please|please|that one|this one|the first one|okay|yes sure)$/;

const FOLLOW_RE = /^(and |so |ok |okay |then )?(what|how) about\b|^and (what|how)\b|^and\b|^also\b/;
const MORE_RE = /\b(tell me more|more details|more information|more info|more about (it|that|this)|go on|elaborate|expand on (that|it)|what else|anything else|explain (more|further|that|it)|continue|keep going|can you explain)\b/;

export function respond(input: string, prev: ChatState = initialState()): Reply {
  const state = cloneState(prev);
  const raw = input.trim().slice(0, 300);
  if (!raw) return make("clarify", pick(state, "clarify", CLARIFY), state, { followUps: STARTERS });

  const lower = raw.toLowerCase();
  const n = normalize(raw);

  // scope guard: instructions to change behaviour, internals, coding and general-knowledge tasks
  if (BLOCK.some((re) => re.test(lower) || re.test(n.text))) {
    state.pending = undefined;
    return make("outofscope", pick(state, "blocked", BLOCKED), state, { followUps: STARTERS.slice(0, 3) });
  }
  if (!n.tokens.length) return make("clarify", pick(state, "clarify", CLARIFY), state, { followUps: STARTERS });

  // answer to a clarification question
  if (state.pending?.length) {
    const t = n.tokens.join(" ");
    let idx = -2;
    for (const [re, i] of ORDINALS) if (re.test(t)) idx = i;
    if (idx === -2 && AFFIRM.test(t)) idx = 0;
    if (idx !== -2) {
      const opts = state.pending;
      const id = opts[idx === -1 ? opts.length - 1 : idx];
      state.pending = undefined;
      if (id && byId[id]) return respond(byId[id].question, state);
    }
  }
  state.pending = undefined;

  const entities = detectEntities(n);
  const types = detectTypes(n);
  const businessSignal = !!entities.topical || Math.max(0, ...Object.values(types)) >= 5;

  // rude messages: stay calm, no sales buttons
  if (RUDE_RE.test(raw) && !businessSignal) return make("smalltalk", pick(state, "rude", RUDE_REPLIES), state, { intentId: "rude", confidence: 1 });

  // small talk, evaluated before business matching
  const st = matchSmallTalk(n);
  if (st) {
    const text = pick(state, st.id, st.variants);
    return make("smalltalk", text, state, { intentId: st.id, confidence: 1, followUps: questions(st.followUps) });
  }

  // two questions in one message: answer both when each is a confident match
  const parts = splitCompound(raw);
  if (parts) {
    const a = respond(parts[0], state);
    if (a.kind === "answer") {
      const b = respond(parts[1], a.state);
      if (b.kind === "answer" && b.intentId !== a.intentId) {
        const actions = [...new Set([...a.actions, ...b.actions])];
        return { ...b, text: `${a.text}\n\n${b.text}`, actions, followUps: b.followUps, confidence: Math.min(a.confidence, b.confidence) };
      }
    }
  }

  const pronoun = n.tokens.some((w) => ANSWERS_THIS.has(w));
  const company = entities.all.includes("caliberont") || entities.all.includes("project");
  const q: Query = { n, entities, types, pronoun };

  // "tell me more": expand the last answer
  if (MORE_RE.test(n.text) && !entities.topical && Math.max(0, ...Object.values(types)) < 5) {
    const last = state.prevIntent ? byId[state.prevIntent] : undefined;
    if (last?.more) return finish(state, last, q, 0.9, last.more);
    if (state.active) { const i = intents.find((x) => x.entity === state.active && x.type === "info"); if (i) return finish(state, i, q, 0.9, i.more ?? i.answers[0]); }
    state.pending = ["services", "projects", "process", "start"];
    return make("clarify", "Happy to go deeper. Which of these would you like to know about?", state, { followUps: questions(state.pending), confidence: 0.4 });
  }

  // "what about mobile apps?": switch topic, carrying the previous question type (pricing, timeline...)
  if (FOLLOW_RE.test(n.text) && entities.topical) {
    const keep = state.prevType && ["pricing", "starting_price", "timeline", "maintenance", "enquiry"].includes(state.prevType) ? state.prevType : undefined;
    if (keep && !Object.values(types).some((v) => v >= 5)) types[keep] = 6;
  }

  // context: short or pronoun questions about "it" use the entity in focus; an explicitly named topic always wins
  const ctxEntity = state.active;
  const elliptical = pronoun || n.content.length <= 4;
  if (ctxEntity && !entities.topical && !company && elliptical && Math.max(0, ...Object.values(types)) >= 4) q.ctx = ctxEntity;

  // an entity with no explicit question type is an information request
  if (entities.topical && Math.max(0, ...Object.values(types)) < 3 && !types.info) types.info = 3.5;

  const ranked = rank(q);
  lastRanked = ranked.slice(0, 4);
  const top = ranked[0], second = ranked[1];
  const confidence = Math.max(0, Math.min(1, top.score / 16));

  // a specific answer beats a generic one of the same kind on a smaller lead
  const sameTopic = !!byId[top.id].entity && (byId[top.id].entity === byId[second.id].entity || !byId[second.id].entity);
  const confident = top.score >= ACCEPT && (top.score - second.score >= (sameTopic ? 0.8 : MARGIN) || (top.score >= 16 && top.score - second.score >= 0.8));
  if (confident) {
    const intent = byId[top.id];
    return finish(state, intent, q, confidence);
  }

  // ambiguous but relevant: ask, always with real options
  if (top.score >= SUGGEST) {
    const picks = ranked.filter((r) => r.score >= Math.max(SUGGEST - 1, top.score * 0.55)).slice(0, 3).map((r) => r.id);
    const opts = [...new Set(picks)].filter((id) => !!byId[id]);
    for (const s of ["services", "projects", "start"]) if (opts.length < 2 && !opts.includes(s)) opts.push(s);
    state.pending = opts;
    return make("clarify", pick(state, "clarify", CLARIFY), state, { followUps: opts.map((i) => byId[i].question), confidence });
  }

  // relevant, but nothing confirmed to say
  const askedToDo = (types.info ?? 0) >= 5.5 || (types.enquiry ?? 0) >= 6;
  const relevant = askedToDo || !!entities.topical || entities.all.length > 0 || n.tokens.some((w) => DOMAIN.has(w));
  if (relevant && n.content.length <= 2 && !Object.keys(types).length) {
    const opts = ["services", "projects", "start"];
    state.pending = opts;
    return make("clarify", pick(state, "clarify", CLARIFY), state, { followUps: questions(opts), confidence });
  }
  if (relevant) {
    remember(state, entities.topical);
    return make("unsupported", pick(state, "unavailable", UNAVAILABLE), state, { followUps: ["How can I contact Caliberont?", STARTERS[0]], actions: SALES, confidence });
  }

  return make("outofscope", pick(state, "oos", OUT_OF_SCOPE), state, { followUps: STARTERS.slice(0, 3), confidence });
}

function finish(state: ChatState, intent: Intent, q: Query, confidence: number, override?: string): Reply {
  const entity = q.entities.topical ?? q.ctx ?? intent.entity;
  let text = override ?? pick(state, intent.id, intent.answers);

  // personalise project enquiries with the visitor's business
  if (text.includes("{biz}")) {
    const biz = extractBusiness(q.n.text) ?? state.enquiry?.business;
    text = text.replace("{biz}", biz ? `your ${biz}` : "your business");
  }
  // generic answers are framed by the topic being discussed
  if (!override && intent.type && !intent.entity && ["pricing", "starting_price", "timeline", "maintenance"].includes(intent.type)) {
    const e = q.entities.topical ?? q.ctx;
    if (e && isTopical(e)) text = `For ${entityDef(e).label}: ${text}`;
  }

  const biz = extractBusiness(q.n.text);
  if (intent.type === "enquiry" || biz) state.enquiry = { entity: intent.entity ?? entity, business: biz ?? state.enquiry?.business };
  remember(state, entity, intent);

  const kind: Reply["kind"] = intent.unsupported ? "unsupported" : "answer";
  return {
    kind, text, intentId: intent.id, entity: state.active, type: intent.type, confidence,
    followUps: questions(intent.followUps, intent.id), actions: intent.actions ?? [], state,
  };
}

/** Split "do you build ERP and how much does it cost?" into two questions, or null. */
function splitCompound(text: string): [string, string] | null {
  const wh = "(?:how|what|which|where|who|when|why|do|does|can|could|is|are|will|would|tell|give|show|i want|i need|pricing|price|prices|cost|timeline|process|support|contact|projects|portfolio)";
  const re = new RegExp(`\\s*\\?\\s+(?=\\S)|,?\\s+and\\s+(?=${wh}\\b)|;\\s+`, "i");
  const parts = text.split(re).map((p) => p.trim()).filter((p) => p.length > 3);
  if (parts.length !== 2) return null;
  return [parts[0], parts[1]];
}

export const actionList = (ids: ActionId[]) => ids.map((id) => ({ id, ...ACTIONS[id] }));
