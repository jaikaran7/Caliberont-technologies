export const company = {
  name: "Caliberont Solutions", location: "Raidurg, Hyderabad",
  phone: "+91 9522393223", phoneHref: "tel:+919522393223", email: "info@schoolkiterp.com",
};
export const nav = [
  { label: "Work", href: "/work" }, { label: "Services", href: "/#services" }, { label: "Process", href: "/#process" },
  { label: "SchoolKit", href: "/schoolkit" }, { label: "Contact", href: "/contact" },
];
export const stats = [
  { v: "10+", l: "Completed projects" }, { v: "3", l: "Founders" }, { v: "5", l: "Core services" }, { v: "2025", l: "Founder-led since" },
];
export const noList = [["BUILD", "WITH PURPOSE"], ["CONNECT", "YOUR SYSTEMS"], ["AUTOMATE", "THE ROUTINE"], ["SCALE", "WITH CONFIDENCE"]];
export const stack = ["Next.js", "TypeScript", "React", "Tailwind CSS", "PostgreSQL", "Vercel", "Docker", "OpenAI", "Python", "FastAPI"];
export const services = [
  { icon: "app", title: "Mobile App Development", sub: "Apps people use every day", body: "Mobile applications for customers, staff, and field teams, connected to the systems your business already runs on." },
  { icon: "web", title: "ERP & Enterprise Software", sub: "One system for the whole business", body: "School management, trading, HR, and operations software that replaces scattered spreadsheets with one shared record." },
  { icon: "rocket", title: "SaaS & Cloud Solutions", sub: "Products built to grow", body: "Subscription software and cloud platforms for many customers at once, built to stay reliable as usage grows." },
  { icon: "ai", title: "AI & Business Automation", sub: "Less routine, more results", body: "AI assistants, WhatsApp and voice flows, and process automation that take repetitive work off your team's plate." },
];
export type Project = { slug: string; title: string; tag: string; status: string; blurb: string; img?: string; alt?: string; href?: string; art?: "vedha" | "hrms"; crop?: boolean };
export const projects: Project[] = [
  { slug: "schoolkit", title: "SchoolKit ERP", tag: "School ERP platform", status: "Live product", img: "/projects/schoolkit-hero.webp", crop: true, alt: "SchoolKit admin dashboard (sample data)", href: "https://www.schoolkiterp.com",
    blurb: "Students, attendance, academics, exams, fees, staff, communication, and transport in one multi-branch school system, with dashboards for admins, teachers, and parents." },
  { slug: "vedhaprem", title: "Vedhaprem Mandi", tag: "Wholesale trading system", status: "Private client system", art: "vedha",
    blurb: "A wholesale onion trading and floor management system covering lot management, inventory, and daily mandi operations. Private, not publicly hosted." },
  { slug: "intechroot", title: "InTechRoot", tag: "Careers platform + admin", status: "Live project", img: "/projects/intechroot.webp", alt: "InTechRoot global IT solutions website", href: "https://www.intechroot.com/",
    blurb: "A global IT solutions website with an admin to manage job postings, applications, and the full hiring workflow from applied to hired." },
  { slug: "am-global", title: "AM Global Packaging", tag: "E-commerce + admin", status: "Live project", img: "/projects/am-global.webp", alt: "AM Global Packaging handmade paper storefront", href: "https://www.amglobalpackagingsolutions.com/papers/home",
    blurb: "A storefront for handmade cotton and marbled paper, with an admin to manage products, categories, orders, stock, quotations, and customer enquiries." },
  { slug: "imagine-walls", title: "Imagine Walls", tag: "Interior design studio", status: "Live project", img: "/projects/imagine-walls.webp", alt: "Imagine Walls interior design website", href: "https://www.theimaginewalls.com/",
    blurb: "A portfolio site for a Hyderabad interior design studio, with an admin to manage interior projects, clients, quotations, and invoices." },
  { slug: "arusu", title: "Arusu Aus Garden Care", tag: "Service business site", status: "Live project", img: "/projects/arusu-garden.webp", alt: "Arusu Aus Garden Care website", href: "https://www.arusuausgardencare.com.au/",
    blurb: "A commercial landscaping and garden care website for Geelong and Victoria, with an admin to manage the projects shown on the site." },
  { slug: "hrms", title: "HRMS Portal", tag: "HR management", status: "In development", art: "hrms",
    blurb: "A human resource management portal we are building in-house. Still in development and not yet released." },
];
export const process = [
  { n: "01", title: "Discover", body: "We learn how your business works, agree the goal and who will use the system, and define what done looks like." },
  { n: "02", title: "Design", body: "We map the screens, data, and connections between systems, and test the riskiest parts first." },
  { n: "03", title: "Engineer", body: "We build the product, connect it to your other tools, and test it with real data as we go." },
  { n: "04", title: "Deploy & Scale", body: "We launch, train your people, and keep improving the system as your business grows." },
];
export const team = [
  { name: "Arukala Badrinath", role: "Founder, Product & Engineering", initials: "AB", linkedin: "",
    bio: "Leads product direction and client projects at Caliberont, turning day-to-day operations into software that works.",
    points: ["SchoolKit ERP — school management platform", "Admin systems for e-commerce and hiring", "First point of contact for new projects"] },
  { name: "Jai Karan", role: "Co-founder, Platform Engineering", initials: "JK", linkedin: "",
    bio: "Builds the software behind Caliberont's ERP and SaaS products, with a focus on organised data and smooth releases.",
    points: ["SchoolKit ERP — platform engineering", "Web apps, dashboards, and admin systems", "Launching and maintaining live systems"] },
  { name: "Vishwam", role: "Co-founder, Systems & Automation", initials: "V", linkedin: "",
    bio: "Works on order handling, internal tools, and automation, so businesses spend less time on repetitive work.",
    points: ["E-commerce order flow and inventory", "HRMS portal — in development", "Automation and AI assistants"] },
];
export const outcomes = [
  { n: "01", big: "10 modules", label: "On one shared school record", tag: "School ERP platform", quote: "Student records, fees, and exams scattered across files, now in one system.", foot: "SchoolKit ERP · Live product" },
  { n: "02", big: "1 system", label: "For lots, stock, and daily trading", tag: "Wholesale trading", quote: "Lots, inventory, and daily mandi operations managed in one system.", foot: "Vedhaprem Mandi · Private client system" },
  { n: "03", big: "5 stages", label: "From applied to hired", tag: "Hiring workflow", quote: "Job postings and applications managed through one clear hiring pipeline.", foot: "InTechRoot · Live project" },
];
export const moreCards = [
  { tag: "E-commerce + admin", title: "AM Global Packaging", body: "A storefront for handmade paper, with an admin to manage products, orders, stock, quotations, and enquiries." },
  { tag: "Interior design studio", title: "Imagine Walls", body: "A portfolio site for a Hyderabad interior design studio, with an admin to manage projects, clients, quotations, and invoices." },
  { tag: "HR management", title: "HRMS Portal", body: "A human resource management portal we are building in-house. Still in development and not yet released." },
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
