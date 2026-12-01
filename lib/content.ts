export const company = {
  name: "Caliberont Solutions", location: "Raidurg, Hyderabad",
  phone: "+91 9522393223", phoneHref: "tel:+919522393223", email: "info@schoolkiterp.com",
};
export const nav = [
  { label: "Work", href: "/work" }, { label: "Services", href: "/#services" }, { label: "Process", href: "/#process" },
  { label: "SchoolKit", href: "/schoolkit" }, { label: "Contact", href: "/contact" },
];
export const stats = [
  { v: "10+", l: "Completed projects" }, { v: "3", l: "Founders" }, { v: "Small team", l: "Senior builders" }, { v: "1 day", l: "Reply time" },
];
export const noList = ["Retainers", "Account managers", "Subcontractors", "Double entry"];
export const stack = ["Next.js", "TypeScript", "React", "Tailwind CSS", "PostgreSQL", "Vercel", "Docker", "OpenAI", "Python", "FastAPI"];
export const services = [
  { icon: "web", title: "Premium Websites", sub: "Brand, launch, and conversion", body: "Fast marketing sites with sharp positioning, polished UI, SEO metadata, and a component system that can keep growing." },
  { icon: "app", title: "Web Apps & Software", sub: "Dashboards, SaaS, and tools", body: "Multi-tenant products, portals, ERP and school management systems, mobile apps, API integrations, admin systems, and workflow software built for daily use." },
  { icon: "ai", title: "AI & ML Systems", sub: "Useful models in real workflows", body: "Chat, voice agents, WhatsApp automation, classification, extraction, and agent flows wrapped in production product surfaces." },
  { icon: "rocket", title: "Automation & Deployment", sub: "Less fragile launches", body: "Background jobs, data and business-process automation, CI/CD, release paths, alerts, and production handoffs that make the ship date calmer." },
];
export type Project = { slug: string; title: string; tag: string; status: string; blurb: string; img?: string; alt?: string; href?: string; art?: "vedha" | "hrms"; crop?: boolean };
export const projects: Project[] = [
  { slug: "schoolkit", title: "SchoolKit ERP", tag: "School ERP platform", status: "Live + admin", img: "/projects/schoolkit-hero.webp", crop: true, alt: "SchoolKit admin dashboard (sample data)", href: "https://www.schoolkiterp.com",
    blurb: "Students, attendance, academics, exams, fees, staff, communication, and transport in one multi-branch school system, with dashboards for admins, teachers, and parents." },
  { slug: "am-global", title: "AM Global Packaging", tag: "E-commerce + admin", status: "Live + admin", img: "/projects/am-global.webp", alt: "AM Global Packaging handmade paper storefront", href: "https://www.amglobalpackagingsolutions.com/papers/home",
    blurb: "A storefront for handmade cotton and marbled paper, with an admin to manage products, categories, orders, stock, quotations, and customer enquiries." },
  { slug: "intechroot", title: "InTechRoot", tag: "Careers platform + admin", status: "Live + admin", img: "/projects/intechroot.webp", alt: "InTechRoot global IT solutions website", href: "https://www.intechroot.com/",
    blurb: "A global IT solutions website with an admin to manage job postings, applications, and the full hiring workflow from applied to hired." },
  { slug: "vedhaprem", title: "Vedhaprem Mandi", tag: "Wholesale trading system", status: "Private system", art: "vedha",
    blurb: "A wholesale onion trading and floor management system covering lot management, inventory, and daily mandi operations. Private, not publicly hosted." },
  { slug: "imagine-walls", title: "Imagine Walls", tag: "Interior design studio", status: "Live + admin", img: "/projects/imagine-walls.webp", alt: "Imagine Walls interior design website", href: "https://www.theimaginewalls.com/",
    blurb: "A portfolio site for a Hyderabad interior design studio, with an admin to manage interior projects, clients, quotations, and invoices." },
  { slug: "arusu", title: "Arusu Aus Garden Care", tag: "Service business site", status: "Live + admin", img: "/projects/arusu-garden.webp", alt: "Arusu Aus Garden Care website", href: "https://www.arusuausgardencare.com.au/",
    blurb: "A commercial landscaping and garden care website for Geelong and Victoria, with an admin to manage the projects shown on the site." },
  { slug: "hrms", title: "HRMS Portal", tag: "HR management", status: "In development", art: "hrms",
    blurb: "A human resource management portal we are building in-house. In development locally and not yet released." },
];
export const process = [
  { n: "01", title: "Align on the goal", body: "We lock the product goal, user flow, roles, constraints, and definition of done before the build gets momentum." },
  { n: "02", title: "Prototype the risk", body: "The riskiest surface comes first: data model, roles and permissions, payments, auth, or deployment." },
  { n: "03", title: "Build production", body: "The app surface, backend, integrations, QA, and release path move together instead of getting bolted on late." },
  { n: "04", title: "Ship and document", body: "We launch the smallest useful version, document the system, and make the next iteration obvious." },
];
export const team = [
  { name: "Arukala Badrinath", role: "Founder, Product & Engineering", initials: "AB",
    bio: "Leads product direction and client engagements across every Caliberont build, turning day-to-day operations into software that runs.",
    points: ["SchoolKit ERP — school management platform", "Admin systems for e-commerce and hiring", "Primary contact for new engagements"] },
  { name: "Jai Karan", role: "Co-founder, Platform Engineering", initials: "JK",
    bio: "Builds the platforms behind Caliberont's ERP, SaaS, and web products, with a focus on clean data models and dependable releases.",
    points: ["SchoolKit ERP — platform engineering", "Web apps, dashboards, and admin systems", "Release and deployment paths"] },
  { name: "Vishwam", role: "Co-founder, Systems & Automation", initials: "V",
    bio: "Works on order flows, internal tools, and automation, so that businesses spend less time on repetitive work.",
    points: ["E-commerce order flow and inventory", "HRMS portal — in development", "Automation and AI workflows"] },
];
export const outcomes = [
  { n: "01", big: "8 weeks", label: "From kickoff to a new school live on SchoolKit", tag: "SchoolKit onboarding", quote: "A new school, kicked off and running in eight weeks.", foot: "SchoolKit onboarding · 2026" },
  { n: "02", big: "10 modules", label: "On one shared school record", tag: "School ERP platform", quote: "Students, fees, exams, and transport finally live in one place.", foot: "SchoolKit platform · 2026" },
  { n: "03", big: "1 admin", label: "For orders, products, stock, and enquiries", tag: "E-commerce order flow", quote: "The whole order flow runs from a single admin.", foot: "AM Global · 2026" },
];
export const moreCards = [
  { tag: "Wholesale trading system", title: "Vedhaprem Mandi", body: "A wholesale onion trading and floor management system covering lot management, inventory, and daily mandi operations. Private and not publicly hosted." },
  { tag: "HR management", title: "HRMS Portal", body: "A human resource management portal we are building in-house, developed locally and not yet released." },
  { tag: "Interior design studio", title: "Imagine Walls", body: "A portfolio site for a Hyderabad interior design studio, with an admin to manage interior projects, clients, quotations, and invoices." },
];
export const schoolkitModules = [
  ["Student Management", "Student profiles, admissions, academic information, documents, and records."],
  ["Attendance", "Daily attendance, class attendance, and attendance history."],
  ["Academics", "Classes, sections, subjects, curriculum, and academic workflows."],
  ["Examinations", "Examinations, marks, grades, results, and academic performance."],
  ["Fee Management", "Fee structures, collections, discounts, receipts, and payment records."],
  ["Teacher & Employee", "Staff profiles, responsibilities, attendance, and organisational information."],
  ["Communication", "Administrators, teachers, and parents connected through centralised communication."],
  ["Transportation", "Routes, vehicles, drivers, and transportation information."],
  ["Reports & Analytics", "School data turned into reports and dashboards."],
  ["Multi-Branch", "Multiple school branches managed from one centralised ERP."],
];
