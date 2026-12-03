/**
 * Cali's knowledge base.
 * Every fact below comes from information already published on this website (lib/content.ts and the page copy).
 * Do not add prices, delivery times, guarantees, legal terms, client names or capabilities that are not published there.
 * Where the company has not confirmed something, the answer says so and points to the team.
 */
import type { EntityId } from "./entities";

export type ActionId = "call" | "email" | "contact" | "schoolkit" | "work";

export const CONTACT = {
  company: "Caliberont Solutions",
  phone: "+91 9522393223",
  phoneHref: "tel:+919522393223",
  email: "caliberont@gmail.com",
  emailHref: "mailto:caliberont@gmail.com",
  location: "Raidurg, Hyderabad",
};

export const ACTIONS: Record<ActionId, { label: string; href: string; external?: boolean }> = {
  call: { label: `Call ${CONTACT.phone}`, href: CONTACT.phoneHref },
  email: { label: "Email us", href: CONTACT.emailHref },
  contact: { label: "Contact form", href: "/contact" },
  schoolkit: { label: "SchoolKit ERP", href: "https://www.schoolkiterp.com", external: true },
  work: { label: "View our work", href: "/work" },
};

/** Contact buttons, shown only when a visitor asks about pricing, quotes, contact details, starting a project or a human. */
export const SALES: ActionId[] = ["contact", "call", "email"];

export const IDENTITY = {
  name: "Cali",
  subtitle: "Your Caliberont assistant.",
  status: "Project & service assistant",
  placeholder: "Ask Cali anything about Caliberont...",
  footer: "Built by Caliberont. Designed to help.",
};

export const WELCOME = "Hey! I'm Cali, your Caliberont assistant. Whether you're exploring a new product, looking to automate your business or just curious about what we do, I'm here to help.";

/** The four starter questions shown on the welcome screen, in order. */
export const STARTERS = [
  "What services does Caliberont offer?",
  "Can you build custom ERP software?",
  "How much does a project cost?",
  "How do I start a project?",
];

export const OUT_OF_SCOPE = [
  "That's outside my area of expertise. I can help you with Caliberont's software solutions, products and project enquiries.",
  "I'm only able to help with Caliberont, so that one's beyond me. Ask me about our services, SchoolKit, how projects work or how to get in touch.",
  "I can't help with that one, but I'm happy to talk about what Caliberont builds and how we work.",
];
export const BLOCKED = [
  "Sorry, that's not something I can help with. I'm here for questions about Caliberont, so ask me about our services, products or projects.",
  "I can only help with Caliberont's services, products and projects, so I'll leave that one. What would you like to know about our work?",
  "That's not something I can do. I'm here to answer questions about Caliberont, so ask me about our services, products or how to start a project.",
];
export const UNAVAILABLE = [
  "I don't have confirmed details on that, and I'd rather not guess. Our team can give you an accurate answer.",
  "That's not something I have verified information on. The Caliberont team is the best place to get a reliable answer.",
  "I don't want to give you an unconfirmed answer on that one. Please check with the team directly.",
];
export const CLARIFY = [
  "I want to point you to the right answer. Which of these is closest to what you mean?",
  "I could take that a couple of ways. Which one did you have in mind?",
  "Just so I get this right, are you asking about one of these?",
];

export type IntentType = "info" | "introduction" | "ownership" | "pricing" | "starting_price" | "timeline" | "process" | "technical" | "maintenance" | "enquiry" | "contact" | "comparison";

export interface Intent {
  id: string;
  /** the question type this intent answers (used with the detected entity) */
  type?: IntentType;
  /** the business entity this intent is about; omit for generic answers */
  entity?: EntityId;
  /** canonical question: used for suggestion chips and must resolve back to this intent */
  question: string;
  examples?: string[];
  /** multi-word cues, order-insensitive, matched on the normalised text */
  phrases?: string[];
  /** single-word cues with weights */
  keywords?: [string, number][];
  /** approved answer variations, rotated per conversation. {biz} is replaced by the visitor's business if known */
  answers: string[];
  /** shown for "tell me more" straight after this answer */
  more?: string;
  followUps: string[];
  actions?: ActionId[];
  /** relevant but not confirmed by the company: answered honestly and handed to the team */
  unsupported?: boolean;
}

const kw = (s: string, w = 2): [string, number][] => s.split(" ").map((x) => [x, w]);

export const intents: Intent[] = [
  /* ---------------------------- company ---------------------------- */
  { id: "about", type: "introduction", question: "Tell me about Caliberont",
    phrases: ["about caliberont", "what is caliberont", "who is caliberont", "what does caliberont do", "your company", "what do you do", "company introduction", "caliberont solutions", "about the company", "company overview"],
    keywords: [["caliberont", 1.5], ["introduction", 2], ["overview", 2]],
    answers: [
      "Caliberont Solutions is a founder-led software engineering company based in Raidurg, Hyderabad. We build mobile apps, enterprise software, SaaS platforms and intelligent automation for growing businesses, with 10+ projects completed.",
      "We're a founder-led software company in Hyderabad. Our work covers mobile apps, custom ERP, SaaS and cloud platforms, and AI and business automation.",
    ],
    more: "We've been founder-led since 2025, with three founders and 10+ completed projects. Our products and client work include SchoolKit ERP, Vedhaprem Mandi and several live websites with admin systems.",
    followUps: ["services", "team", "projects"] },
  { id: "founded", question: "When was Caliberont founded?",
    phrases: ["when founded", "when started", "how old", "since when", "founded in", "company history", "when established", "how long in business"],
    keywords: [["founded", 3], ["established", 3], ["history", 2]],
    answers: ["Caliberont has been founder-led since 2025, and we've completed 10+ projects since."], followUps: ["about", "projects"] },
  { id: "location", question: "Where is Caliberont located?",
    phrases: ["where are you", "your office", "your address", "which city", "office address", "where located", "where based"],
    keywords: [["location", 3], ["located", 3], ["address", 2.5], ["office", 2.5], ["hyderabad", 2], ["raidurg", 2], ["city", 1.5], ["based", 1.5]],
    answers: [`Caliberont Solutions is based in ${CONTACT.location}.`, `Our office is in ${CONTACT.location}.`], followUps: ["contact", "about"] },
  { id: "team", question: "Who are the founders?",
    examples: ["tell me about your team", "who works at caliberont", "who works here", "about the team", "meet the founders"],
    phrases: ["who are the founders", "who runs", "who owns caliberont", "behind caliberont", "meet the team", "your team", "who is the ceo", "who started caliberont", "the founders", "who founded"],
    keywords: [["founder", 3], ["founders", 3], ["team", 1.5], ["ceo", 2.5], ["leadership", 2.5]],
    answers: [
      "Caliberont is led by three founders: Arukala Badrinath (Founder, AI & Integrations), Jai Karan (Co-founder, Business & Design) and Vishwam (Co-founder, Backend Engineering).",
      "Three founders run Caliberont: Arukala Badrinath leads AI and integrations, Jai Karan leads business and design, and Vishwam leads backend engineering.",
    ],
    more: "You'll find their profiles in the \"Meet the people behind Caliberont\" section on the home page.", followUps: ["badrinath", "jaikaran", "vishwam"] },
  { id: "badrinath", question: "Who is Badrinath?",
    keywords: [["badrinath", 5], ["arukala", 5], ["badri", 4]],
    answers: ["Arukala Badrinath is the founder of Caliberont and an AI engineer. He leads our AI work, bringing intelligent features and automation into the products we build, and he's the first point of contact for new projects."], followUps: ["team", "ai"] },
  { id: "jaikaran", question: "Who is Jai Karan?",
    keywords: [["jaikaran", 5], ["karan", 5], ["jai", 4]],
    answers: ["Jai Karan is a co-founder of Caliberont, leading business and design. He understands how a business runs, shapes the design and front end, and recommends clear steps to put it into practice."], followUps: ["team", "process"] },
  { id: "vishwam", question: "Who is Vishwam?",
    keywords: [["vishwam", 5], ["viswam", 5]],
    answers: ["Vishwam is a co-founder of Caliberont and a backend developer. He builds the systems and databases behind the front-end and AI work, end to end."], followUps: ["team", "tech"] },
  { id: "teamsize", question: "How big is your team?", unsupported: true,
    phrases: ["team size", "how many people", "how many developers", "how many employees", "how many engineers", "size of team", "how big team"],
    answers: ["Caliberont is founder-led, with three founders. I don't have a wider headcount to share, so for who would work on your project, please ask the team."], followUps: ["team", "contact"], actions: SALES },

  /* ---------------------------- services ---------------------------- */
  { id: "services", type: "info", question: "What services does Caliberont offer?",
    phrases: ["what services", "your services", "services offer", "what can you build", "what can you do for", "areas of expertise", "what solutions", "list of services", "core services", "your offerings"],
    examples: ["what do you offer", "what do you provide", "what do you build", "what can you build", "what do you do for clients", "what do you specialize in", "what are your capabilities"],
    keywords: [["service", 1.5], ["services", 4], ["capabilities", 6.5], ["capability", 6.5], ["expertise", 3], ["specialize", 3], ["specialise", 3], ["offerings", 6]],
    answers: [
      "Our core services are:\n• Mobile App Development\n• ERP & Enterprise Software\n• SaaS & Cloud Solutions\n• AI & Business Automation (AI assistants, WhatsApp and voice flows, and process automation)\n\nAsk me about any of them for more detail.",
      "We focus on four areas: mobile apps, custom ERP and enterprise software, SaaS and cloud platforms, and AI and business automation. We also build websites. Every one of these is a priority for us. Which one would you like to hear about?",
    ],
    followUps: ["mobile", "erp", "saas", "ai"] },
  { id: "mobile", type: "info", entity: "mobile", question: "Do you build mobile apps?",
    phrases: ["mobile app", "mobile application", "app development", "build an app", "make an app", "develop an app", "android app", "ios app"],
    keywords: [["mobile", 1.5], ["app", 1.5]],
    answers: [
      "Yes, Mobile App Development is one of our core services. We build mobile applications for customers, staff and field teams, connected to the systems your business already runs on.",
      "We do. Mobile apps for customers, staff and field teams are a core service, built to connect with the systems you already use.",
    ],
    more: "For specifics such as platforms, features and scope, the team can advise once they know your requirements.", followUps: ["price_mobile", "timeline_mobile", "start_mobile"] },
  { id: "mobile_platforms", entity: "mobile", unsupported: true, question: "Do you build Android and iOS apps?",
    phrases: ["android and ios", "ios and android", "cross platform", "native app", "native or hybrid"], keywords: [["android", 3], ["ios", 3], ["iphone", 3], ["platform", 1], ["platforms", 1.5]],
    answers: ["Mobile apps are a core service, but I don't have confirmed details on which platforms we build for. The team can confirm what suits your project."], followUps: ["mobile", "contact"], actions: SALES },
  { id: "erp", type: "info", entity: "erp", question: STARTERS[1],
    phrases: ["custom erp", "erp software", "erp system", "enterprise software", "management system", "business software", "erp solutions", "develop erp", "build erp"],
    keywords: [["erp", 1.5], ["enterprise", 2]],
    answers: [
      "Yes, we develop custom ERP solutions tailored to business operations. We build around the way your business works, replacing scattered spreadsheets with one shared record.",
      "We do. Custom ERP is a core service: one system built around how your business actually runs, instead of scattered spreadsheets.",
    ],
    more: "Our ERP work includes SchoolKit ERP (a multi-branch school system), Vedhaprem Mandi (a private wholesale trading system) and an in-house HRMS portal that's still in development.", followUps: ["erp_examples", "price_erp", "start_erp"] },
  { id: "erp_examples", entity: "erp", question: "What ERP systems have you built?",
    phrases: ["erp examples", "examples of erp", "erp have you built", "erp you built", "erps have you", "erp projects", "erp you have built", "erp have you developed", "erp you developed"],
    answers: ["Our ERP work includes SchoolKit ERP (schools, live product), Vedhaprem Mandi (wholesale trading, private client system) and an HRMS portal we're building in-house."], followUps: ["schoolkit", "vedha", "erp_industries"] },
  { id: "erp_industries", entity: "erp", question: "Which industries do you build ERP for?",
    phrases: ["which industries", "what industries", "industries do you", "what sectors", "which sectors", "what kind of businesses", "what type of business"],
    answers: ["Our published ERP work covers school management, wholesale trading, HR and operations. If your industry isn't listed, tell the team how your business runs and they can say whether it's a fit."], followUps: ["erp_examples", "start_erp"] },
  { id: "saas", type: "info", entity: "saas", question: "Do you build SaaS products?",
    phrases: ["saas product", "saas platform", "subscription software", "saas development", "build saas", "software as a service"],
    keywords: [["saas", 2]],
    answers: ["Yes. SaaS & Cloud Solutions is a core service: subscription software and cloud platforms for many customers at once, built to stay reliable as usage grows.", "We do. We build subscription software and cloud platforms that serve many customers at once and stay reliable as usage grows."],
    followUps: ["price_saas", "cloud", "start_saas"] },
  { id: "cloud", type: "info", entity: "cloud", question: "Do you offer cloud solutions?",
    phrases: ["cloud solution", "cloud platform", "cloud development", "on the cloud", "cloud based"], keywords: [["cloud", 2]],
    answers: ["Yes, cloud solutions are part of our SaaS & Cloud Solutions service: cloud platforms that serve many customers at once and stay reliable as usage grows. For specific cloud providers, please check with the team."], followUps: ["saas", "hosting", "deployment"] },
  { id: "ai", type: "info", entity: "ai", question: "What AI solutions do you offer?",
    phrases: ["ai solution", "ai integration", "intelligent automation", "ai assistant", "ai services", "artificial intelligence", "build chatbot", "ai development", "ai for business"],
    keywords: [["ai", 2], ["chatbot", 2.5], ["intelligent", 1.5]],
    answers: ["AI & Business Automation is a core service: AI assistants, WhatsApp and voice flows, and process automation that take repetitive work off your team's plate. Our AI work is led by founder Arukala Badrinath.", "We build AI assistants, WhatsApp and voice flows, and process automation. It's one of our core services, led by founder Arukala Badrinath."],
    followUps: ["voice", "whatsapp", "automation"] },
  { id: "voice", type: "info", entity: "voice", question: "Do you build AI voice agents?",
    phrases: ["voice agent", "voice assistant", "voice bot", "voice flow", "answer calls", "ai voice", "voice automation", "call bot", "phone assistant"], keywords: [["voice", 2.5], ["ivr", 3]],
    answers: ["Yes. Our AI & Business Automation service includes voice and chat assistants that answer common questions, with every conversation saved as a clear record in your admin. The voice demo on our website is illustrative.", "We do build voice assistants. They handle common questions, and each conversation is saved as a clear record in your admin."],
    more: "For what a voice assistant could handle for your business, the team can advise once they know your use case.", followUps: ["whatsapp", "price_ai", "start_ai"] },
  { id: "whatsapp", type: "info", entity: "whatsapp", question: "Can you automate WhatsApp?",
    phrases: ["whatsapp automation", "whatsapp flow", "whatsapp bot", "whatsapp integration", "automate whatsapp", "whatsapp enquiries", "whatsapp business"], keywords: [["whatsapp", 3]],
    answers: ["Yes. We build WhatsApp flows for enquiries, updates and follow-ups, and every conversation is saved as a clear record in your admin.", "We do. WhatsApp flows for enquiries, updates and follow-ups are part of our automation work, with each conversation recorded in your admin."],
    followUps: ["voice", "automation", "start_ai"] },
  { id: "automation", type: "info", entity: "automation", question: "Can you automate our business processes?",
    phrases: ["process automation", "workflow automation", "business process", "repetitive work", "manual work", "business automation", "automate business", "automate our"], keywords: [["automation", 3], ["automate", 3], ["repetitive", 2], ["workflow", 2]],
    answers: ["Yes. Business process automation is part of our AI & Business Automation service. It takes repetitive work off your team's plate and connects your systems so they work together.", "We do. We automate repetitive work and connect your systems so they work together, as part of our AI & Business Automation service."],
    more: "If you describe the work you'd like to automate, the team can advise on the right approach.", followUps: ["data_automation", "whatsapp", "start_ai"] },
  { id: "data_automation", entity: "automation", question: "Do you do data automation?",
    phrases: ["data automation", "automate data", "data entry", "data processing", "data workflows", "spreadsheet automation", "automate spreadsheets", "automate excel"], keywords: [["data", 2]],
    answers: ["Data and process automation falls under our AI & Business Automation service: connecting your systems so work flows between them and routine tasks stop landing on your team. For a specific data workflow, the team can advise."], followUps: ["automation", "integrations"] },
  { id: "websites", type: "info", entity: "website", question: "Do you build websites?",
    phrases: ["build website", "website development", "web design", "web development", "ecommerce site", "make a website", "develop a website", "build a site", "web app"], keywords: [["website", 2.5], ["websites", 2.5]],
    answers: ["Yes, we build websites, and they're as much a priority for us as everything else we do. We've built client websites with an admin system behind them, such as AM Global Packaging, Imagine Walls and InTechRoot."], followUps: ["price_website", "projects", "start_website"], actions: ["work"] },
  { id: "landing", type: "info", entity: "landing", question: "Can you build a landing page?",
    phrases: ["landing page", "one page website", "single page website", "simple website", "basic website"], keywords: [["landing", 3]],
    answers: ["Yes, we build websites, and a landing page can be part of that. For what's involved in your case, please share the details with the team."], followUps: ["price_landing", "websites"], actions: ["work"] },

  /* ---------------------------- products & projects ---------------------------- */
  { id: "schoolkit", type: "info", entity: "schoolkit", question: "What is SchoolKit?",
    phrases: ["school erp", "school management software", "erp for schools"], keywords: [["schoolkit", 2]],
    answers: [
      "SchoolKit is our school ERP. It brings students, attendance, academics, examinations, fees, communication, staff and transport into one multi-branch system, with separate dashboards for admins, teachers and parents.",
      "SchoolKit is a school management ERP built by Caliberont. One multi-branch platform covers students, attendance, exams, fees, staff, communication and transport, with dashboards for admins, teachers and parents.",
    ],
    more: "You can see it at schoolkiterp.com or on our SchoolKit page. The demo there uses sample data.", followUps: ["schoolkit_owner", "schoolkit_modules", "schoolkit_demo"], actions: ["schoolkit"] },
  { id: "schoolkit_owner", type: "ownership", entity: "schoolkit", question: "How is SchoolKit related to Caliberont?",
    phrases: ["who developed schoolkit", "who built schoolkit", "who made schoolkit", "who owns schoolkit", "schoolkit related", "schoolkit your product", "schoolkit yours", "schoolkit part of", "schoolkit connected", "schoolkit by caliberont"],
    answers: ["SchoolKit is a product built by Caliberont. We list it as one of our live products, and the schoolkiterp.com website is where you can see it.", "Caliberont built SchoolKit. It's our school ERP product, listed on this site as a live product."],
    followUps: ["schoolkit", "schoolkit_modules"], actions: ["schoolkit"] },
  { id: "schoolkit_modules", entity: "schoolkit", question: "What modules does SchoolKit have?",
    phrases: ["schoolkit modules", "schoolkit features", "what can schoolkit do", "schoolkit manage fees", "schoolkit exams", "schoolkit attendance", "schoolkit transport", "modules does"], keywords: [["modules", 3], ["module", 3], ["features", 2.5], ["feature", 2.5]],
    answers: ["SchoolKit has ten modules: Student Management, Attendance, Academics, Examinations, Fee Management, Teacher & Employee, Communication, Transportation, Reports & Analytics, and Multi-Branch. Admin, teacher and parent dashboards are included."],
    followUps: ["schoolkit_demo", "schoolkit_price", "schoolkit_custom"], actions: ["schoolkit"] },
  { id: "schoolkit_demo", entity: "schoolkit", question: "Can I get a SchoolKit demo?",
    phrases: ["schoolkit demo", "request a demo", "book a demo", "see a demo", "demo for my school", "get a demo", "live demo", "product demo"], keywords: [["demo", 5], ["demonstration", 4], ["trial", 3]],
    answers: ["You can request a SchoolKit demo through our contact page, or by calling or emailing the team. The demo on schoolkiterp.com uses sample data."], followUps: ["schoolkit", "schoolkit_price"], actions: ["contact", "schoolkit", "call"] },
  { id: "schoolkit_custom", entity: "schoolkit", unsupported: true, question: "Can SchoolKit be customised for my school?",
    phrases: ["customise schoolkit", "customize schoolkit", "schoolkit custom", "change schoolkit", "schoolkit customization", "schoolkit customisation", "schoolkit for my school"],
    answers: ["I don't have confirmed details on customising SchoolKit for an individual school. The team can tell you what's possible for your requirements."], followUps: ["schoolkit_modules", "schoolkit_demo"], actions: SALES },
  { id: "schoolkit_time", type: "timeline", entity: "schoolkit", unsupported: true, question: "How long does SchoolKit take to set up?",
    phrases: ["schoolkit setup", "schoolkit set up", "schoolkit implementation", "schoolkit onboarding", "schoolkit take to set up", "schoolkit go live", "implement schoolkit"],
    answers: ["I don't have a published setup timeline for SchoolKit, so I can't promise one. The team can tell you what to expect for your school."], followUps: ["schoolkit_demo", "contact"], actions: SALES },
  { id: "projects", question: "What projects have you completed?",
    phrases: ["completed projects", "past work", "your work", "case study", "what have you built", "your clients", "your portfolio", "previous projects", "show me your portfolio", "projects you have done", "projects done", "projects completed", "work samples", "who are your clients", "projects have you completed", "projects have you done", "projects have you built", "past projects", "your projects", "your past"],
    keywords: [["portfolio", 3], ["completed", 2], ["clients", 2], ["delivered", 2], ["experience", 1.5], ["references", 2]],
    answers: ["We've completed 10+ projects. Selected work includes:\n• SchoolKit ERP (live product)\n• Vedhaprem Mandi (private client system, wholesale trading)\n• InTechRoot (careers platform)\n• AM Global Packaging (e-commerce + admin)\n• Imagine Walls (interior design studio site + admin)\n• Vagdevi Nrityakshetra (dance school site + admin)\n• Arusu Aus Garden Care (service business site + admin)\n• HRMS Portal (in development)\n\nThe Work page has the details."],
    followUps: ["projects_status", "schoolkit", "erp_examples"], actions: ["work"] },
  { id: "projects_status", question: "Which of your projects are live?",
    phrases: ["which projects are live", "projects are live", "live projects", "live products", "in development", "what is live", "which are live", "still in development"],
    answers: ["SchoolKit is a live product, and InTechRoot, AM Global Packaging, Imagine Walls, Vagdevi Nrityakshetra and Arusu Aus Garden Care are live projects. Vedhaprem Mandi is a private client system, and the HRMS Portal is still in development."], followUps: ["projects", "hrms"], actions: ["work"] },
  { id: "vedha", entity: "vedha", question: "What is Vedhaprem Mandi?",
    phrases: ["vedhaprem mandi", "wholesale trading", "mandi software", "onion trading"], keywords: [["vedhaprem", 4], ["mandi", 4], ["onion", 3]],
    answers: ["Vedhaprem Mandi is a private client system for wholesale onion trading and floor management, covering lot management, inventory and daily mandi operations. It isn't publicly hosted, so there's no public link."], followUps: ["erp", "projects"] },
  { id: "hrms", entity: "hrms", question: "What is the HRMS Portal?",
    phrases: ["hrms portal", "hr software", "hr management", "human resource", "hr system"], keywords: [["hrms", 4], ["payroll", 3]],
    answers: ["The HRMS Portal is a human resource management portal we're building in-house. It's still in development and hasn't been released yet."], followUps: ["erp", "projects_status"] },
  { id: "intechroot", entity: "intechroot", question: "What is InTechRoot?",
    phrases: ["hiring workflow", "careers platform", "job posting", "job applications"], keywords: [["intechroot", 5], ["recruitment", 2], ["careers", 1.5]],
    answers: ["InTechRoot is a global IT solutions website with an admin to manage job postings, applications and the full hiring workflow from applied to hired. It's a live project on our Work page."], followUps: ["projects", "websites"], actions: ["work"] },
  { id: "amglobal", entity: "amglobal", question: "What did you build for AM Global Packaging?",
    phrases: ["am global", "handmade paper", "global packaging"], keywords: [["amglobal", 5], ["packaging", 3], ["paper", 2]],
    answers: ["AM Global Packaging is a storefront for handmade cotton and marbled paper, with an admin to manage products, categories, orders, stock, quotations and customer enquiries. It's a live project on our Work page."], followUps: ["projects", "websites"], actions: ["work"] },
  { id: "imaginewalls", entity: "imaginewalls", question: "What is Imagine Walls?",
    phrases: ["imagine walls", "interior design"], keywords: [["imagine", 3], ["interior", 3]],
    answers: ["Imagine Walls is a portfolio site for a Hyderabad interior design studio, with an admin to manage projects, clients, quotations and invoices. It's a live project on our Work page."], followUps: ["arusu", "projects"], actions: ["work"] },
  { id: "arusu", entity: "arusu", question: "What is Arusu Aus Garden Care?",
    phrases: ["garden care", "arusu aus"], keywords: [["arusu", 5], ["garden", 3], ["landscaping", 3]],
    answers: ["Arusu Aus Garden Care is a commercial landscaping and garden care website for Geelong and Victoria, with an admin to manage the projects shown on the site, build quotations, raise invoices and track accounts. It's a live project on our Work page."], followUps: ["imaginewalls", "projects"], actions: ["work"] },

  /* ---------------------------- pricing ---------------------------- */
  { id: "price", type: "pricing", question: STARTERS[2],
    answers: [
      "We don't publish fixed prices, because the cost depends on what you need built. For an accurate estimate, share your requirements with the team.",
      "Pricing is scoped to each project rather than listed, since it depends on what you need built. The team can give you an accurate estimate once they understand your requirements.",
    ], followUps: ["start", "timeline", "process"], actions: SALES },
  { id: "price_erp", type: "pricing", entity: "erp", question: "How much does a custom ERP cost?",
    answers: ["The cost of a custom ERP depends on the modules, number of users, integrations and operational requirements. We don't publish fixed prices, so the team can scope it once they understand your workflow.", "For a custom ERP, the cost depends on the modules you need, how many people use it, what it connects to and how your operations run. The team can give you an estimate after hearing your requirements."],
    followUps: ["timeline_erp", "start_erp", "erp_examples"], actions: SALES },
  { id: "price_mobile", type: "pricing", entity: "mobile", question: "How much does a mobile app cost?",
    answers: ["The cost of a mobile app depends on its features, the platforms, how it connects to your existing systems and how many types of users it has. We don't publish fixed prices, so please share your idea with the team for an estimate."], followUps: ["timeline_mobile", "start_mobile"], actions: SALES },
  { id: "price_website", type: "pricing", entity: "website", question: "How much does a website cost?",
    answers: ["Website cost depends on the number of pages, the content and any features such as an admin system. We haven't published fixed website prices, so the team can quote once they know what you need."], followUps: ["startprice_website", "timeline_website"], actions: SALES },
  { id: "price_landing", type: "pricing", entity: "landing", question: "How much does a landing page cost?",
    answers: ["We haven't published a price for landing pages. The cost depends on the content, design and any features you need, so the team can give you a quote once they understand your requirements."], followUps: ["startprice_landing", "timeline_website"], actions: SALES },
  { id: "price_saas", type: "pricing", entity: "saas", question: "How much does a SaaS product cost?",
    answers: ["The cost of a SaaS or cloud platform depends on its features, expected usage, integrations and hosting needs. We don't publish fixed prices, so the team can scope it with you."], followUps: ["start_saas", "saas"], actions: SALES },
  { id: "price_ai", type: "pricing", entity: "ai", question: "How much does AI or WhatsApp automation cost?",
    answers: ["The cost of AI assistants, WhatsApp or voice automation depends on the channels, the conversations or processes involved and what they connect to. We don't publish fixed prices, so the team can estimate once they know your use case."], followUps: ["start_ai", "ai"], actions: SALES },
  { id: "schoolkit_price", type: "pricing", entity: "schoolkit", question: "How much does SchoolKit cost?",
    answers: ["SchoolKit pricing isn't published on this website. The team can share details if you request a demo or get in touch."], followUps: ["schoolkit_demo", "schoolkit_modules"], actions: ["contact", "call", "email"] },
  { id: "startprice", type: "starting_price", question: "What is your starting price?",
    answers: ["We haven't published a starting price, because projects are scoped to what you need built. If you share your requirements, the team can give you a realistic estimate.", "I don't have a starting price to share, as we scope every project individually. The team can give you an estimate once they know what you need."],
    followUps: ["price", "start"], actions: SALES },
  { id: "startprice_website", type: "starting_price", entity: "website", question: "What is the starting price for a website?",
    answers: ["We haven't published a starting price for websites. The cost depends on the pages, content and features you need, so the team can give you a realistic figure once they know your requirements."], followUps: ["price_website", "websites"], actions: SALES },
  { id: "startprice_landing", type: "starting_price", entity: "landing", question: "What is the starting price for a landing page?",
    answers: ["We haven't published a starting price for landing pages or simple websites. The cost depends on the content, design and features you need, so the team can quote once they've seen your requirements."], followUps: ["price_landing", "websites"], actions: SALES },
  { id: "startprice_erp", type: "starting_price", entity: "erp", question: "What is the starting price for an ERP?",
    answers: ["We don't publish a starting price for custom ERP, because the cost depends on modules, users, integrations and operational requirements. The team can scope it with you."], followUps: ["price_erp", "start_erp"], actions: SALES },
  { id: "startprice_mobile", type: "starting_price", entity: "mobile", question: "What is the starting price for a mobile app?",
    answers: ["We don't publish a starting price for mobile apps, because the cost depends on features, platforms and integrations. Share your idea with the team for a realistic estimate."], followUps: ["price_mobile", "start_mobile"], actions: SALES },
  { id: "free_consult", unsupported: true, question: "Do you offer a free consultation?",
    phrases: ["free consultation", "free quote", "free estimate", "free trial", "free demo", "is it free", "any free", "free of charge", "free call", "free meeting", "free advice"], keywords: [["free", 3], ["consultation", 3], ["complimentary", 3]],
    answers: ["I don't have confirmed details on free consultations or trials. Please ask the team directly."], followUps: ["contact", "start"], actions: SALES },
  { id: "discount", unsupported: true, question: "Do you offer discounts?",
    phrases: ["any discount", "offer discount", "offers", "special offer", "negotiate price", "negotiable", "bargain", "coupon", "promo"], keywords: [["discount", 4], ["discounts", 4], ["negotiate", 3], ["negotiable", 3], ["offers", 1]],
    answers: ["I don't have any information on discounts or offers. The team can talk you through pricing for your project."], followUps: ["price", "contact"], actions: SALES },
  { id: "payment", unsupported: true, question: "What are your payment terms?",
    phrases: ["payment terms", "payment plan", "payment method", "advance payment", "pay in installments", "pay in instalments", "how to pay", "payment options", "milestone payment", "upfront payment", "pay upfront"], keywords: [["payment", 3], ["installments", 3], ["instalments", 3], ["emi", 3], ["advance", 2], ["invoice", 1.5], ["gst", 2]],
    answers: ["I don't have confirmed payment terms to share. The team will set out how payment works for your project."], followUps: ["price", "contact"], actions: SALES },

  /* ---------------------------- timelines ---------------------------- */
  { id: "timeline", type: "timeline", question: "How long does a project take?",
    answers: ["Timelines depend on the scope of the project, so I can't give a fixed duration here. Share your requirements with the team for an accurate answer.", "The time a project takes depends on its scope, so I won't guess a number. The team can give you a realistic timeline once they know what you need."],
    followUps: ["process", "price", "start"], actions: SALES },
  { id: "timeline_erp", type: "timeline", entity: "erp", question: "How long does an ERP project take?",
    answers: ["The timeline for a custom ERP depends on the modules, integrations and how much existing data needs to move across, so I can't promise a duration. The team can give you a realistic plan after the Discover phase."], followUps: ["process", "price_erp"], actions: SALES },
  { id: "timeline_mobile", type: "timeline", entity: "mobile", question: "How long does a mobile app take to build?",
    answers: ["The timeline for a mobile app depends on its features, platforms and integrations, so I can't give a fixed duration. The team can estimate once they know your requirements."], followUps: ["process", "price_mobile"], actions: SALES },
  { id: "timeline_website", type: "timeline", entity: "website", question: "How long does a website take to build?",
    answers: ["How long a website takes depends on its pages, content and features, so I can't promise a duration. The team can give you a realistic timeline once they know what you need."], followUps: ["price_website", "process"], actions: SALES },
  { id: "timeline_ai", type: "timeline", entity: "ai", question: "How long does AI or WhatsApp automation take to set up?",
    answers: ["Setup time for AI, WhatsApp or voice automation depends on the flows involved and what they connect to, so I can't give a fixed duration. The team can advise for your use case."], followUps: ["process", "price_ai"], actions: SALES },

  /* ---------------------------- process & starting a project ---------------------------- */
  { id: "process", type: "process", question: "What is your development process?",
    answers: ["Every project follows four phases:\n1. Discover: we learn how your business works and agree the goal.\n2. Design: we map the screens, data and connections between systems.\n3. Engineer: we build the product and test it with real data as we go.\n4. Deploy & Scale: we launch, train your people and keep improving.", "We work in four phases: Discover, Design, Engineer, and Deploy & Scale. In short, we learn your business first, design before we build, test with real data while building, and stay on to improve after launch."],
    followUps: ["process_discover", "timeline", "start"] },
  { id: "process_discover", question: "What happens in the Discover phase?",
    phrases: ["discover phase", "discovery phase", "phase discover", "first phase", "what is discover", "discover stage"], keywords: [["discover", 4], ["discovery", 4]],
    answers: ["In Discover, we learn how your business works, agree the goal and who will use the system, and define what done looks like."], followUps: ["process_design", "start"] },
  { id: "process_design", question: "What happens in the Design phase?",
    phrases: ["design phase", "design stage", "phase design", "second phase", "what is design phase"],
    answers: ["In Design, we map the screens, data and connections between systems, and test the riskiest parts first."], followUps: ["process_engineer", "process_discover"] },
  { id: "process_engineer", question: "What happens in the Engineer phase?",
    phrases: ["engineer phase", "engineering phase", "build phase", "development phase", "phase engineer", "third phase", "engineer stage"], keywords: [["engineer", 3]],
    answers: ["In Engineer, we build the product, connect it to your other tools and test it with real data as we go."], followUps: ["process_deploy", "process_design"] },
  { id: "process_deploy", question: "What happens in the Deploy and Scale phase?",
    phrases: ["deploy and scale", "deploy scale", "last phase", "final phase", "fourth phase", "scale phase", "deploy phase", "after we build"], keywords: [["scale", 3], ["deploy", 3]],
    answers: ["In Deploy & Scale, we launch the system, train your people and keep improving it as your business grows."], followUps: ["support", "deployment"] },
  { id: "start", type: "enquiry", question: STARTERS[3],
    phrases: ["start a project", "get started", "first step", "next steps", "work with you", "new project", "begin a project", "start project", "hire you", "hire caliberont", "i have an idea", "have an idea", "kick off"],
    answers: ["Getting started is simple: tell us what you want to build, including your goals, timeline and any links you already have. Use the contact form, or call or email us, and the project begins with the Discover phase.", "Just tell the team what you'd like to build, with your goals, timeline and any links you already have. You can use the contact form, call or email, and we'll begin with the Discover phase."],
    followUps: ["start_info", "process", "price"], actions: SALES },
  { id: "start_info", question: "What should I share when I get in touch?",
    phrases: ["what should i share", "what information", "what details", "what do you need from me", "what do i need to provide", "what to prepare", "what do i need to start", "what do you need to start", "need from me"],
    answers: ["It helps to share what you want to build, your goals, your timeline and any links or examples you already have. Even a rough idea is a fine place to start."], followUps: ["start", "process"], actions: ["contact"] },
  { id: "start_erp", type: "enquiry", entity: "erp", question: "I need a custom ERP. How do I start?",
    answers: ["Yes, we develop custom ERP solutions tailored to business operations. For {biz}, the best first step is to share how it runs today, such as stock, orders, billing and the people involved, so the team can scope what you need. You can use the contact form, or call or email us."], followUps: ["price_erp", "timeline_erp", "process"], actions: SALES },
  { id: "start_mobile", type: "enquiry", entity: "mobile", question: "I need a mobile app. How do I start?",
    answers: ["Yes, we build mobile apps. For {biz}, the best first step is to tell the team who the app is for and what it should do, plus any systems it needs to connect to. You can use the contact form, or call or email us."], followUps: ["price_mobile", "timeline_mobile", "process"], actions: SALES },
  { id: "start_website", type: "enquiry", entity: "website", question: "I need a website. How do I start?",
    answers: ["Yes, we build websites, and every project is a priority for us. For {biz}, tell the team what the site needs to do and any examples you like. You can use the contact form, or call or email us."], followUps: ["price_website", "projects"], actions: SALES },
  { id: "start_saas", type: "enquiry", entity: "saas", question: "I want to build a SaaS product. How do I start?",
    answers: ["Yes, we build SaaS and cloud platforms. For {biz}, the best first step is to share your idea, who the customers are and what the product should do. You can use the contact form, or call or email us."], followUps: ["price_saas", "process"], actions: SALES },
  { id: "start_ai", type: "enquiry", entity: "ai", question: "I want to automate my business. How do I start?",
    answers: ["Yes, we build AI assistants, WhatsApp and voice flows, and process automation. For {biz}, the best first step is to describe the work you'd like to take off your team's plate. You can use the contact form, or call or email us."], followUps: ["price_ai", "process"], actions: SALES },

  /* ---------------------------- contact ---------------------------- */
  { id: "contact", type: "contact", question: "How can I contact Caliberont?",
    phrases: ["contact details", "get in touch", "reach you", "contact caliberont", "how to contact", "contact information", "contact you"], keywords: [["contact", 2]],
    answers: [`You can reach Caliberont Solutions at:\n• Phone: ${CONTACT.phone}\n• Email: ${CONTACT.email}\n• Office: ${CONTACT.location}\n\nOr send a message through the contact form.`], followUps: ["location", "start"], actions: SALES },
  { id: "contact_phone", type: "contact", question: "What is your phone number?",
    phrases: ["phone number", "call you", "give me your number", "your number", "mobile number", "call caliberont", "can i call", "contact number"], keywords: [["phone", 3], ["call", 2], ["number", 2]],
    answers: [`You can call us on ${CONTACT.phone}.`], followUps: ["contact_email", "contact"], actions: ["call", "contact"] },
  { id: "contact_email", type: "contact", question: "What is your email address?",
    phrases: ["email address", "email you", "your email", "send an email", "mail you", "email id", "mail id"], keywords: [["email", 3], ["mail", 2]],
    answers: [`You can email the team at ${CONTACT.email}.`], followUps: ["contact_phone", "contact"], actions: ["email", "contact"] },
  { id: "contact_human", type: "contact", question: "Can I talk to someone from the team?",
    phrases: ["talk to someone", "speak to someone", "talk to a person", "speak to a person", "talk to a human", "speak to a human", "talk to the team", "speak to the team", "human representative", "talk to founder", "speak to founder", "talk to a representative", "customer support", "speak with someone", "talk with someone", "someone from the team"],
    answers: ["Of course. The quickest way is to call the team or send a message through the contact form, and someone will get back to you."], followUps: ["contact", "start"], actions: SALES },
  { id: "contact_meeting", unsupported: true, question: "Can I book a call or meeting?",
    phrases: ["book a call", "book a meeting", "schedule a call", "schedule a meeting", "set up a meeting", "set up a call", "arrange a call", "appointment", "callback", "call me back", "call back"], keywords: [["meeting", 2.5], ["appointment", 3], ["callback", 3]],
    answers: ["I can't book meetings myself, but you can call or email the team, or use the contact form and ask for a call."], followUps: ["contact", "start"], actions: SALES },

  /* ---------------------------- technology & operations ---------------------------- */
  { id: "tech", type: "technical", question: "What technologies do you use?",
    phrases: ["tech stack", "technology stack", "programming language", "what technologies", "which technologies", "which languages", "what languages", "do you use"],
    keywords: [["stack", 2.5], ["technology", 2.5], ["technologies", 2.5], ["tech", 2], ["framework", 2], ["frameworks", 2], ["react", 3], ["python", 3], ["nextjs", 3], ["typescript", 3], ["postgresql", 3], ["postgres", 3], ["docker", 3], ["vercel", 3], ["fastapi", 3], ["tailwind", 3], ["openai", 3], ["database", 2]],
    answers: ["The technologies listed on our website are Next.js, TypeScript, React, Tailwind CSS, PostgreSQL, Vercel, Docker, OpenAI, Python and FastAPI. For the choices on your own project, the team can advise.", "Our published stack is Next.js, TypeScript, React, Tailwind CSS, PostgreSQL, Vercel, Docker, OpenAI, Python and FastAPI."],
    followUps: ["tech_other", "process", "services"] },
  { id: "tech_other", unsupported: true, question: "Do you work with Flutter, AWS or other technologies?",
    phrases: ["react native", "other technologies", "other languages", "other frameworks"],
    keywords: [["flutter", 5], ["kotlin", 5], ["swift", 5], ["angular", 5], ["vue", 5], ["java", 5], ["aws", 5], ["azure", 5], ["gcp", 5], ["php", 5], ["laravel", 5], ["django", 5], ["node", 3], ["nodejs", 5], ["mongodb", 5], ["mysql", 5], ["firebase", 5], ["wordpress", 5], ["shopify", 5], ["wix", 5], ["dotnet", 5], ["salesforce", 5]],
    answers: ["Those aren't on our published technology list, so I can't confirm them. The team can tell you what they'd recommend for your project."], followUps: ["tech", "contact"], actions: SALES },
  { id: "support", type: "maintenance", question: "Do you offer maintenance and support?",
    phrases: ["after launch", "after delivery", "post launch", "maintenance support", "bug fix", "after handover", "after deployment", "software updates", "ongoing support", "keep improving"],
    keywords: [["support", 2.5], ["maintenance", 2.5], ["maintain", 2.5], ["bug", 2], ["bugs", 2], ["updates", 1.5], ["upgrade", 1.5]],
    answers: ["Our Deploy & Scale phase covers launching the system, training your people and continuing to improve it as your business grows. For specific maintenance or support arrangements, please check with the team.", "After launch we train your people and keep improving the system as your business grows, as part of Deploy & Scale. The details of any maintenance arrangement are best confirmed with the team."],
    followUps: ["process", "contact"], actions: ["contact"] },
  { id: "hosting", entity: "cloud", question: "Do you handle hosting?",
    phrases: ["hosting", "host it", "hosted where", "where hosted", "who hosts", "server", "hosting cost", "hosting provider", "do you host"], keywords: [["hosting", 4], ["hosted", 3], ["servers", 2], ["server", 2]],
    answers: ["Launching the system is part of our Deploy & Scale phase, and our published stack includes Vercel and Docker. For hosting arrangements and costs on your project, please confirm with the team."], followUps: ["deployment", "tech"], actions: ["contact"] },
  { id: "deployment", question: "How do you deploy projects?",
    phrases: ["how do you deploy", "go live", "going live", "deployment", "deploy", "launch process", "how do you launch", "launch the system"], keywords: [["deployment", 4], ["deploy", 3], ["launch", 3], ["launching", 3]],
    answers: ["Deployment is part of the Deploy & Scale phase: we launch the system, train your people and keep improving it. The exact setup depends on the project, so the team can walk you through it."], followUps: ["process_deploy", "hosting"] },
  { id: "integrations", question: "Can you integrate with our existing systems?",
    phrases: ["existing systems", "existing software", "integrate with", "integration with", "connect to our", "connect with our", "connect our systems", "third party", "api integration", "integrations", "tally", "payment gateway", "connect to existing"], keywords: [["integration", 3], ["integrations", 3], ["integrate", 3], ["connect", 2], ["api", 2]],
    answers: ["Yes, connecting to the systems your business already runs on is central to how we work, and it's built into the Engineer phase. For a specific tool or API, please check with the team."], followUps: ["process_engineer", "contact"] },
  { id: "customization", question: "Can the software be customised to my business?",
    phrases: ["customise", "customize", "customization", "customisation", "tailor", "tailored", "custom made", "built around my", "specific requirements", "my own requirements", "changes later", "add features later", "add new features"], keywords: [["custom", 2], ["tailor", 2.5], ["customized", 3], ["customised", 3], ["bespoke", 3]],
    answers: ["Yes, our projects are built around the way your business works rather than from a one-size-fits-all template. The team can tell you how that applies to your requirements."], followUps: ["start", "process"] },
  { id: "sourcecode", unsupported: true, question: "Who owns the source code?",
    phrases: ["source code", "own the code", "own the software", "own the app", "own my data", "intellectual property", "code ownership", "who owns the code", "ownership of the code", "ip rights", "own the project", "own the system", "own the product", "who owns the app", "who owns the software", "who owns the project", "who will own", "project ownership", "ownership of the project", "ownership of the software"], keywords: [["ownership", 3], ["owns", 1.5]],
    answers: ["Ownership of source code and intellectual property hasn't been published, so I can't answer that for you. Please raise it with the team before starting a project."], followUps: ["contact", "start"], actions: SALES },
  { id: "legal", unsupported: true, question: "Do you offer a guarantee or sign an NDA?",
    phrases: ["sign an nda", "service level", "money back", "legal terms", "terms and conditions", "terms of service", "privacy policy", "data protection"], keywords: [["guarantee", 4], ["warranty", 4], ["nda", 4], ["refund", 4], ["sla", 4], ["contract", 3.5], ["agreement", 3], ["confidential", 3], ["confidentiality", 3], ["legal", 2.5]],
    answers: ["I don't have confirmed information on guarantees, warranties, NDAs or contract terms. Please ask the team, who can set these out for your project."], followUps: ["contact", "start"], actions: SALES },
  { id: "security", unsupported: true, question: "How secure are your systems?",
    phrases: ["data security", "secure are", "keep data safe", "data safe", "is my data safe", "security measures", "data privacy", "data breach", "backup", "backups", "encryption"], keywords: [["security", 3.5], ["secure", 3], ["privacy", 3], ["encrypted", 3], ["gdpr", 4], ["compliance", 3.5]],
    answers: ["I don't have verified details on our security practices to share here. For security or compliance requirements, please ask the team directly."], followUps: ["contact", "process"], actions: SALES },
  { id: "careers", unsupported: true, question: "Are you hiring?",
    phrases: ["are you hiring", "job openings", "job opening", "work for you", "work at caliberont", "join your team", "join caliberont", "apply for a job", "career opportunities"], keywords: [["hiring", 3], ["internship", 4], ["internships", 4], ["vacancy", 4], ["vacancies", 4], ["careers", 3], ["jobs", 3]],
    answers: ["I don't have any information on openings. Please email the team to ask about opportunities."], followUps: ["contact", "about"], actions: ["email", "contact"] },
  { id: "hours", unsupported: true, question: "What are your working hours?",
    phrases: ["working hours", "business hours", "office hours", "office timings", "opening hours", "are you open", "open on", "available on", "timings"], keywords: [["hours", 3.5], ["weekend", 3], ["holiday", 3], ["weekends", 3], ["timings", 3]],
    answers: ["I don't have our working hours confirmed. The quickest way to find out is to call or message the team."], followUps: ["contact"], actions: ["call", "contact"] },
  { id: "compare_erp_saas", type: "comparison", entity: "erp", question: "What is the difference between ERP and SaaS?",
    phrases: ["erp and saas", "erp or saas", "erp vs saas", "saas vs erp", "saas and erp", "saas or erp", "difference between erp"],
    answers: ["An ERP is one system built around how your own business operates, such as stock, billing, staff and operations. A SaaS product is subscription software offered to many customers at once. If you're not sure which fits, the team can help you decide."], followUps: ["erp", "saas"] },
  { id: "compare_app_web", type: "comparison", entity: "mobile", question: "Should I build a mobile app or a website?",
    phrases: ["app or website", "website or app", "app vs website", "website vs app", "app and website", "website and app", "mobile app or website", "app or web"],
    answers: ["It depends on who will use it and what it needs to do. We build mobile apps and websites, and each one gets our full attention. The team can advise on which suits your case."], followUps: ["mobile", "websites"], actions: ["contact"] },
  { id: "compare", type: "comparison", question: "How are you different from other software companies?",
    phrases: ["why choose you", "why should i choose", "why caliberont", "better than", "different from other", "what makes you different", "how are you different", "compared to others", "why you", "why should i hire", "other companies", "other vendors", "competitors", "unique"], keywords: [["compare", 3], ["comparison", 3], ["difference", 2.5], ["versus", 3], ["vs", 3]],
    answers: ["Caliberont is founder-led, so you work directly with the people building your product, and each project starts by learning how your business actually works. I can't compare us with specific companies, but I can tell you more about how we work."], followUps: ["process", "team", "projects"] },
];

export const byId: Record<string, Intent> = Object.fromEntries(intents.map((i) => [i.id, i]));
