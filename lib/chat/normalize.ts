/**
 * Text normalisation for Cali. Pure, deterministic, dictionary + edit-distance based.
 * Pipeline: lowercase -> strip punctuation -> collapse repeated letters -> expand abbreviations
 * -> explicit spelling fixes -> conservative fuzzy correction against a small business vocabulary
 * -> product-name merging (school kit -> schoolkit).
 */

export const STOP = new Set(["a", "an", "the", "is", "are", "was", "were", "be", "been", "am", "do", "does", "did", "can", "could", "would", "should", "will", "shall", "may", "might", "you", "your", "yours", "i", "me", "my", "we", "our", "us", "to", "of", "for", "in", "on", "at", "and", "or", "with", "by", "please", "it", "its", "this", "that", "those", "these", "there", "tell", "give", "let", "get", "want", "need", "like", "have", "has", "so", "just", "also", "any", "some", "if", "as", "from", "than", "then", "too", "very", "what", "how", "who", "whom", "which", "when", "where", "why", "about", "much", "many", "cali", "hi", "hello", "hey", "yo"]);

/** Informal and abbreviated forms. Values may be several words. */
const ABBREV: Record<string, string> = {
  u: "you", r: "are", ur: "your", yu: "you", ya: "you", yr: "your", thx: "thanks", thnx: "thanks", thanx: "thanks", tnx: "thanks", ty: "thanks", tq: "thanks", thankyou: "thank you", thanku: "thank you",
  gm: "good morning", gn: "good night", gnight: "good night", goodnight: "good night", gudnight: "good night", gudmorning: "good morning", goodmorning: "good morning", gd: "good", gud: "good",
  pls: "please", plz: "please", plss: "please", pleas: "please", hw: "how", wat: "what", wht: "what", wot: "what", whts: "what is", whats: "what is", hows: "how is", whos: "who is", wheres: "where is", thats: "that is", dont: "do not", doesnt: "does not", cant: "can not", wont: "will not", isnt: "is not", im: "i am", youre: "you are", ive: "i have", ill: "i will", lets: "let us",
  abt: "about", bcz: "because", bcoz: "because", coz: "because", cuz: "because", b4: "before", wanna: "want to", gonna: "going to", gotta: "have to", cn: "can", cud: "could", shud: "should", wud: "would", wid: "with", n: "and", w: "with", dis: "this", dat: "that", pple: "people", ppl: "people",
  hii: "hi", hiii: "hi", hiiii: "hi", heyy: "hey", heyyy: "hey", heya: "hey", hiya: "hi", hlo: "hello", hllo: "hello", helo: "hello", hellow: "hello", hallo: "hello", hola: "hello", namaste: "hello", namaskar: "hello", sup: "whats up", wassup: "whats up", wazzup: "whats up", whatsup: "whats up", wasup: "whats up", wsup: "whats up",
  bye: "bye", byee: "bye", byeee: "bye", cya: "see you", cyaa: "see you", seeya: "see you", ttyl: "talk to you later", tc: "take care",
  k: "ok", kk: "ok", okk: "ok", okay: "ok", okie: "ok", okey: "ok", oky: "ok", yeah: "yes", yep: "yes", yup: "yes", yea: "yes", nope: "no", nah: "no",
  mrng: "morning", mrnng: "morning", mornin: "morning", mornng: "morning", evng: "evening", eve: "evening", aftrnoon: "afternoon", nite: "night",
  info: "information", biz: "business", mob: "mobile", apps: "app", infos: "information", dev: "development", devs: "developers", bots: "bot", rn: "right now", asap: "as soon as possible",
  idk: "i do not know", lol: "haha", lmao: "haha", rofl: "haha", btw: "by the way", tbh: "to be honest", imo: "in my opinion", fyi: "for your information",
  contactus: "contact", sourcecode: "source code",
};

/** Explicit misspellings that matter for the business. */
const SPELL: Record<string, string> = {
  wesite: "website", websit: "website", webiste: "website", wbsite: "website", websiet: "website", wesbite: "website", websites: "websites", webside: "website",
  develpment: "development", developement: "development", devlopment: "development", developmnt: "development", developmet: "development", devolopment: "development",
  autmation: "automation", automaton: "automation", automtion: "automation", automasion: "automation", automate: "automate",
  realted: "related", relatd: "related", relted: "related", releted: "related",
  mornming: "morning", morming: "morning", moring: "morning", mornig: "morning",
  schhol: "school", skool: "school", scool: "school", shool: "school", scholl: "school", schol: "school", schooll: "school", skul: "school", schoool: "school",
  moblie: "mobile", mobil: "mobile", mobille: "mobile", mobiel: "mobile", aplication: "application", applicaton: "application", aplicaiton: "application", appliction: "application",
  servces: "services", sevices: "services", sevice: "service", servise: "service", servis: "service", serivce: "service",
  pricng: "pricing", prcing: "pricing", prise: "price", pric: "price", costt: "cost", quation: "quotation", quatation: "quotation", qoute: "quote", qoutation: "quotation",
  maintenence: "maintenance", maintainence: "maintenance", maintanance: "maintenance", maintnance: "maintenance", suport: "support", supprt: "support",
  calibront: "caliberont", caliberon: "caliberont", calibernt: "caliberont", caliberant: "caliberont", caliberent: "caliberont", calibaront: "caliberont", calliberont: "caliberont", calibarent: "caliberont", caliberonts: "caliberont", caliberont: "caliberont", calibrnt: "caliberont", calibrant: "caliberont",
  whatsap: "whatsapp", watsapp: "whatsapp", whatsapp: "whatsapp", whatapp: "whatsapp", watsap: "whatsapp",
  erb: "erp", erpp: "erp", sass: "saas",
  buisness: "business", bussiness: "business", busines: "business", buiness: "business", bisness: "business",
  wholsale: "wholesale", wholesail: "wholesale", whole: "whole",
  timline: "timeline", timelien: "timeline", deliviry: "delivery", delivry: "delivery", delievery: "delivery", delivary: "delivery",
  softwere: "software", sofware: "software", softwear: "software", sotware: "software", softwar: "software",
  compnay: "company", compeny: "company", comapny: "company", comany: "company",
  projct: "project", porject: "project", prject: "project", prjects: "projects", proejct: "project",
  founderr: "founder", foundr: "founder", foundres: "founders",
  techonology: "technology", technolgy: "technology", tecnology: "technology", technologis: "technologies", techstack: "tech stack",
  intergration: "integration", integraton: "integration", integrasion: "integration", intergrations: "integrations",
  custmize: "customize", customise: "customize", customisation: "customization", custamize: "customize", customzation: "customization",
  hostng: "hosting", hostin: "hosting", deploymnt: "deployment", depolyment: "deployment", deploymet: "deployment",
  stating: "starting", startng: "starting", strating: "starting", statring: "starting", sytartibg: "starting", startin: "starting",
  gaurantee: "guarantee", garantee: "guarantee", gurantee: "guarantee", warrenty: "warranty", warrantee: "warranty",
  recieve: "receive", beleive: "believe", definately: "definitely", seperate: "separate",
  alot: "a lot", tomorow: "tomorrow", wich: "which", whch: "which", wer: "where", wen: "when", hou: "how", hwo: "how", waht: "what", wath: "what", wha: "what", teh: "the", adn: "and", taht: "that", thier: "their", cna: "can", yuo: "you", yoy: "you", ypu: "you", tou: "you",
  bild: "build", biuld: "build", buld: "build", buid: "build", creat: "create", crate: "create",
  hrms: "hrms", hrm: "hrms", ecomerce: "ecommerce", ecommerse: "ecommerce", ecomm: "ecommerce", landingpage: "landing page", webapp: "web app",
  maked: "made", developped: "developed", develope: "develop", devloper: "developer",
  phn: "phone", fone: "phone", numbr: "number", nmbr: "number", emial: "email", emal: "email", adress: "address", adres: "address",
  hav: "have", hve: "have", dnt: "do not", tel: "tell", tll: "tell", abuot: "about", abot: "about", aboout: "about",
  explian: "explain", expain: "explain", modul: "module", moduls: "modules", featuers: "features", featurs: "features", feture: "feature", fetures: "features",
  voise: "voice", voicw: "voice", agnet: "agent", agnt: "agent", clould: "cloud", clod: "cloud", clowd: "cloud",
  demonstartion: "demonstration", demoo: "demo", sourse: "source", sorce: "source",
};

/** Words the fuzzy corrector may correct towards. Only business and key question vocabulary. */
const TARGETS = [
  "website", "websites", "development", "developed", "developer", "developers", "develop", "automation", "automate", "related", "relation", "relationship", "morning", "afternoon", "evening", "starting", "started", "services", "service", "pricing", "price", "prices", "project", "projects", "mobile", "application", "applications", "schoolkit", "school", "caliberont", "whatsapp", "business", "software", "enterprise", "product", "products", "company", "founder", "founders", "support", "maintenance", "timeline", "contact", "quotation", "process", "technology", "technologies", "platform", "solution", "solutions", "cloud", "thanks", "hello", "goodbye", "customer", "landing", "features", "feature", "modules", "module", "integration", "integrations", "source", "ownership", "owner", "hosting", "deployment", "delivery", "estimate", "budget", "demo", "human", "person", "assistant", "wholesale", "database", "framework", "language", "languages", "customization", "customize", "guarantee", "warranty", "discount", "payment", "voice", "agent", "agents", "artificial", "intelligence", "chatbot", "ecommerce", "management", "system", "systems", "inventory", "students", "attendance", "examinations", "transport", "transportation", "report", "reports", "analytics", "branch", "dashboard", "dashboards", "location", "address", "office", "email", "phone", "number", "meeting", "consultation", "requirements", "requirement", "proposal", "developing", "building", "provide", "provides", "offer", "offers", "build", "built", "create", "design", "quote", "complete", "completed", "experience", "portfolio", "clients", "working", "worked", "launch", "update", "updates", "upgrade", "security", "privacy", "complaint", "difference", "compare", "comparison", "better", "cheaper", "cheapest", "starting", "minimum", "lowest", "average", "realtime", "generation", "native", "hybrid", "fastapi", "typescript", "postgresql", "python", "nextjs", "react", "docker", "vercel", "openai", "tailwind", "flutter", "kotlin", "android", "iphone", "windows", "linux", "tutorial", "restaurant", "hospital", "clinic", "factory", "warehouse", "retail", "shop", "store", "trading", "mandi", "vedhaprem", "intechroot", "imagine", "walls", "arusu", "garden", "packaging", "hrms", "payroll", "recruitment", "hiring", "careers", "internship", "vacancy", "founded", "established", "history", "mission", "vision", "values", "culture", "bavi", "yourself", "yours", "yourselves", "everyone", "anything", "something",
];

/** Real words that sit within edit distance of a target. Never auto-corrected. */
const PROTECTED = new Set(["prize", "prices", "pride", "price", "stock", "stack", "state", "store", "scale", "scales", "sales", "sale", "small", "smart", "phone", "phase", "place", "plans", "plan", "order", "other", "about", "above", "could", "would", "should", "where", "there", "these", "those", "three", "their", "start", "built", "build", "guild", "build", "built", "chart", "charge", "charges", "check", "chose", "choose", "close", "clear", "cloud", "clown", "crowd", "demos", "deals", "dealer", "dealers", "mobile", "model", "models", "moral", "movie", "music", "never", "night", "noted", "notes", "offer", "often", "ought", "paper", "party", "pilot", "point", "power", "press", "print", "quote", "quite", "quota", "range", "rapid", "ratio", "reach", "ready", "refer", "right", "round", "route", "rules", "scope", "score", "setup", "share", "sheet", "shift", "short", "since", "skill", "sleep", "smile", "solid", "solve", "sound", "space", "speak", "speed", "spend", "split", "staff", "stage", "steps", "still", "story", "study", "style", "super", "table", "taken", "teams", "thank", "thing", "think", "today", "token", "total", "touch", "track", "trade", "trial", "trust", "truth", "under", "until", "usage", "users", "video", "visit", "voice", "waste", "watch", "water", "wheel", "while", "whole", "whose", "world", "worth", "write", "wrong", "years", "young", "agent", "agents", "areas", "basic", "begin", "being", "below", "bring", "broad", "brand", "carry", "cause", "chain", "cheap", "child", "claim", "class", "clean", "click", "coach", "color", "count", "cover", "craft", "daily", "dates", "dream", "drive", "early", "empty", "enjoy", "enter", "equal", "error", "event", "exact", "exist", "extra", "faith", "fault", "field", "final", "first", "fixed", "focus", "force", "found", "frame", "fresh", "front", "fully", "giant", "given", "going", "grade", "grant", "great", "group", "guide", "happy", "heart", "heavy", "hello", "human", "ideas", "image", "index", "inner", "input", "issue", "items", "known", "large", "later", "laugh", "layer", "learn", "least", "leave", "level", "light", "limit", "local", "logic", "loose", "lower", "lucky", "lunch", "major", "maker", "match", "maybe", "meant", "media", "metal", "might", "minor", "money", "month", "mouth", "needs", "nurse", "occur", "ocean", "offer", "older", "opens", "owner", "owned", "owners", "panel", "peace", "phone", "photo", "piece", "plain", "plant", "plate", "pound", "proof", "proud", "prove", "queen", "quick", "quiet", "radio", "raise", "reply", "rough", "rural", "salad", "scene", "screen", "sense", "serve", "seven", "shall", "shape", "share", "sharp", "shown", "sight", "simple", "sixth", "slide", "smell", "sorry", "south", "sport", "squad", "stand", "start", "steel", "stone", "storm", "strip", "stuff", "sugar", "swing", "taste", "teach", "thick", "tired", "title", "topic", "tower", "train", "treat", "trend", "tried", "truck", "twice", "union", "unity", "upper", "upset", "urban", "usual", "valid", "value", "visit", "vital", "waste", "weigh", "weird", "which", "woman", "women", "worry", "worse", "worst", "wound", "yield", "youth", "design", "designs", "desire", "device", "devices", "deliver", "delivers", "service", "serves", "served", "server", "servers", "cloudy", "pricey", "printer", "mobility", "bavi", "baby", "badri", "viswam", "vishwam", "jaikaran", "badrinath", "jai", "karan", "kit", "kits", "erp", "saas", "api", "apis", "ios", "ui", "ux", "hr", "it", ]);

const COMMON = ["expensive", "cheap", "costly", "affordable", "pricey", "worth", "yes", "no", "ok", "not", "all", "can", "now", "new", "old", "own", "one", "two", "three", "four", "five", "ten", "per", "using", "use", "used", "uses", "work", "works", "make", "made", "take", "takes", "long", "time", "day", "days", "week", "weeks", "month", "months", "year", "years", "cost", "costs", "pay", "free", "good", "best", "nice", "great", "cool", "fine", "more", "less", "most", "much", "many", "few", "big", "small", "large", "high", "low", "kind", "type", "sort", "way", "thing", "things", "idea", "case", "first", "next", "last", "after", "before", "during", "while", "again", "still", "already", "only", "even", "ever", "never", "always", "sometimes", "often", "usually", "really", "actually", "basically", "simply", "normal", "normally", "typical", "typically", "general", "generally", "average", "rough", "roughly", "approx", "approximately", "around", "ballpark", "basic", "simple", "standard", "regular", "specific", "different", "similar", "same", "other", "another", "such", "both", "each", "every", "either", "neither", "between", "among", "within", "without", "into", "onto", "over", "under", "out", "off", "up", "down", "here", "there", "now", "then", "today", "tomorrow", "yesterday", "soon", "late", "early", "quick", "quickly", "fast", "slow", "easy", "hard", "real", "true", "sure", "right", "wrong", "able", "possible", "available", "interested", "looking", "planning", "wondering", "curious", "know", "think", "say", "said", "see", "look", "find", "ask", "help", "try", "show", "call", "talk", "speak", "meet", "send", "share", "reach", "hear", "learn", "understand", "mean", "means", "go", "going", "come", "put", "keep", "start", "stop", "end", "begin", "run", "running", "set", "setup", "setting", "plan", "plans", "price", "cost", "both", "got", "get", "getting", "doing", "done", "been", "being", "am", "he", "she", "they", "them", "their", "his", "her", "who", "whose", "yourself", "myself", "company", "team", "people", "person", "business", "businesses", "customers", "customer", "users", "user", "staff", "employees", "owner", "owners", "money", "budget", "rate", "rates", "fee", "fees", "charge", "charges", "payment", "pay", "paid", "invoice", "bill", "advance", "installment", "emi", "online", "offline", "digital", "web", "site", "page", "pages", "tool", "tools", "data", "records", "record", "files", "file", "app", "apps", "code", "coding", "tech", "stack", "model", "feature", "features", "module", "modules", "needed", "needs", "required", "requirement", "requirements", "detail", "details", "information", "info", "question", "questions", "answer", "answers", "example", "examples", "list", "name", "number", "numbers", "email", "phone", "address", "city", "india", "hyderabad", "raidurg", "australia", "country", "world", "global", "local", "big", "start", "starts", "starting", "thanks", "thank", "welcome", "sorry", "hi", "hello", "hey", "yo", "bye", "morning", "afternoon", "evening", "night", "good", "bad", "well", "better", "worse", "happy", "glad", "together", "together", "someone", "somebody", "anyone", "anybody", "everything", "nothing", "anything", "something", "maybe", "perhaps", "probably", "definitely", "certainly", "exactly", "totally", "completely", "fully", "highly", "pretty", "quite", "rather", "somewhat", "enough", "too", "also", "either", "neither", "whether", "though", "although", "because", "since", "unless", "until", "whenever", "wherever", "however", "therefore", "otherwise", "instead", "else", "besides", "except", "regarding", "concerning", "wholesale", "retail", "shop", "shops", "store", "stores", "restaurant", "clinic", "hospital", "factory", "warehouse", "school", "schools", "college", "student", "students", "teacher", "teachers", "parent", "parents", "agency", "startup", "startups", "firm", "organisation", "organization", "industry", "sector", "domain", "field", "niche", "scratch", "existing", "current", "legacy", "manual", "excel", "spreadsheet", "spreadsheets", "paper", "paperwork", "offline", "chat", "message", "messages", "calls", "enquiries", "enquiry", "inquiry", "leads", "lead", "orders", "order", "stock", "inventory", "billing", "invoices", "sales", "accounts", "accounting", "hr", "staffing", "attendance"];

export const LEXICON = new Set<string>([...TARGETS, ...PROTECTED, ...COMMON, ...STOP, ...Object.values(ABBREV).flatMap((v) => v.split(" "))]);
const KNOWN = LEXICON;

const TARGET_LIST = TARGETS.filter((t) => t.length >= 5);

/** Optimal string alignment distance (insert, delete, substitute, transpose). */
export function distance(a: string, b: string): number {
  if (a === b) return 0;
  const al = a.length, bl = b.length;
  if (!al || !bl) return Math.max(al, bl);
  const d: number[][] = Array.from({ length: al + 1 }, (_, i) => [i, ...Array(bl).fill(0)]);
  for (let j = 0; j <= bl; j++) d[0][j] = j;
  for (let i = 1; i <= al; i++) for (let j = 1; j <= bl; j++) {
    const c = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[al][bl];
}

/** Token similarity in [0,1]: 1 exact, otherwise based on edit distance for words of 5+ letters. */
export function tokenSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  const n = Math.min(a.length, b.length);
  if (n < 5 || a[0] !== b[0]) return 0;
  const limit = n >= 8 ? 2 : 1;
  const d = distance(a, b);
  return d <= limit ? 1 - d / (n + 1) : 0;
}

/** Closest business term for an unknown word, or the word itself. Conservative by design. */
function fuzzy(t: string): string {
  if (t.length < 5 || KNOWN.has(t) || /\d/.test(t)) return t;
  let best = t, bestD = 99;
  for (const w of TARGET_LIST) {
    if (w[0] !== t[0]) continue;
    const n = Math.min(w.length, t.length);
    const limit = n >= 8 ? 2 : 1;
    if (Math.abs(w.length - t.length) > limit) continue;
    const d = distance(t, w);
    if (d <= limit && d < bestD) { best = w; bestD = d; }
  }
  return best;
}

const NEXT_MAKES_YOU_ARE = new Set(["a", "an", "the", "not", "so", "very", "really", "going", "welcome", "also", "bot", "ai", "human", "real", "robot", "person", "assistant", "chatbot", "just", "too", "being", "doing", "able", "from", "in"]);

export interface Normalized {
  original: string;
  /** normalised sentence, tokens joined by single spaces */
  text: string;
  tokens: string[];
  /** tokens without stop words */
  content: string[];
  corrections: [string, string][];
}

export function normalize(input: string): Normalized {
  let s = input.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
  s = s.replace(/[’'`]/g, "").replace(/&/g, " and ").replace(/\bw\//g, " with ");
  s = s.replace(/\bwhats ?app\b|\bwhatsap+\b|\bwatsapp\b|\bwats app\b/g, "whatsapp");
  s = s.replace(/\bschool ?kit(s)?( ?erp)?\b|\bschoolkit ?erp\b|\bskool ?kit\b|\bschoolkiterp\b|\bschoolkit(s)?\b/g, "schoolkit");
  s = s.replace(/[^a-z0-9]+/g, " ").trim();
  const raw = s.split(" ").filter(Boolean);
  const out: string[] = [];
  const corrections: [string, string][] = [];

  raw.forEach((word, i) => {
    let t = word.replace(/(.)\1{2,}/g, "$1$1");
    let mapped: string | undefined;
    if (t === "ur") {
      const next = raw[i + 1];
      mapped = next && NEXT_MAKES_YOU_ARE.has(next) ? "you are" : "your";
    } else if (ABBREV[t] !== undefined) mapped = ABBREV[t];
    else if (SPELL[t] !== undefined) mapped = SPELL[t];
    else if (/^\d+$/.test(t) || KNOWN.has(t)) mapped = t;
    else {
      const single = t.replace(/(.)\1+/g, "$1");
      if (ABBREV[single] !== undefined) mapped = ABBREV[single];
      else if (KNOWN.has(single) && single.length > 1) mapped = single;
      else {
        // plural of a known word, or a typo of a business term
        const sing = t.endsWith("s") ? t.slice(0, -1) : "";
        mapped = sing && KNOWN.has(sing) ? t : fuzzy(t);
      }
    }
    if (mapped !== word) corrections.push([word, mapped]);
    out.push(...mapped.split(" "));
  });

  let text = out.join(" ");
  text = text.replace(/\bschool kit( erp)?\b/g, "schoolkit").replace(/\bschoolkit erp\b/g, "schoolkit").replace(/\be mail\b/g, "email").replace(/\bweb site(s)?\b/g, "website$1").replace(/\bwhat is up\b/g, "whats up").replace(/\bgood ?night\b/g, "good night").replace(/\bthank you\b/g, "thanks").replace(/\blanding pages?\b/g, "landing");
  const tokens = text.split(" ").filter(Boolean);
  return { original: input, text: tokens.join(" "), tokens, content: tokens.filter((w) => !STOP.has(w)), corrections };
}
