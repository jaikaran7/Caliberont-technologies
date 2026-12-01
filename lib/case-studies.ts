export type CaseStudy = {
  lead: string;
  problem: string;
  solution: string;
  role: string;
  /** what the system covers, drawn from the project summary on /work */
  covers: string[];
  linkLabel?: string;
  note?: string;
};

/** Detail copy for /work/[slug]. Keep every line factual: nothing here goes beyond what the project summary already states. */
export const caseStudies: Record<string, CaseStudy> = {
  schoolkit: {
    lead: "Students, attendance, academics, exams, fees, staff, communication, and transport in one multi-branch school system.",
    problem: "Schools often run admissions, attendance, fees, and exams on separate tools and spreadsheets, so records are scattered and hard to trust or share between staff and parents.",
    solution: "One school ERP with a shared record for the whole school, and separate dashboards for administrators, teachers, and parents. Multiple branches are managed from one place.",
    role: "SchoolKit is Caliberont's own product. We designed, built, and run it, and set up new schools on it.",
    covers: ["Student management and admissions", "Attendance", "Academics", "Examinations and results", "Fee management", "Teacher and employee records", "Communication with parents", "Transportation", "Reports and analytics", "Multi-branch management"],
    linkLabel: "Live product",
    note: "The product demo uses sample data, not real student information.",
  },
  vedhaprem: {
    lead: "A wholesale onion trading and floor management system covering lot management, inventory, and daily mandi operations.",
    problem: "Daily mandi trading involves many lots, changing stock, and fast-moving floor activity, which is hard to keep accurate on paper or in separate files.",
    solution: "One system for lots, stock, and day-to-day trading operations, so the floor works from a single shared record.",
    role: "Caliberont designed and built this system for the client.",
    covers: ["Lot management", "Inventory", "Daily mandi operations", "Floor management"],
    note: "This is a private client system and is not publicly hosted, so there is no live link. Details can be shared on request.",
  },
  intechroot: {
    lead: "A global IT solutions website with an admin to manage job postings, applications, and the full hiring workflow.",
    problem: "A growing IT company needs a public website and a careers page, and a way to handle applications without chasing them through email.",
    solution: "A company website with a careers section, backed by an admin where the team posts jobs, reviews applications, and moves candidates from applied to hired.",
    role: "Caliberont built the website and the admin system behind it.",
    covers: ["Company website", "Job postings", "Applications", "A five-stage hiring workflow, from applied to hired"],
    linkLabel: "Live site",
  },
  "am-global": {
    lead: "A storefront for handmade cotton and marbled paper, with an admin to manage the business behind it.",
    problem: "A handmade paper business needs to show its range online and handle orders, stock, and quotations without juggling messages and spreadsheets.",
    solution: "An e-commerce storefront for customers, with an admin where the team manages products, categories, orders, stock, quotations, and customer enquiries.",
    role: "Caliberont built the storefront and the admin system.",
    covers: ["Product catalogue and categories", "Orders", "Stock", "Quotations", "Customer enquiries"],
    linkLabel: "Live store",
  },
  "imagine-walls": {
    lead: "A portfolio site for a Hyderabad interior design studio, with an admin to manage the studio's work.",
    problem: "An interior design studio needs to present its projects well and keep client work, quotations, and invoices in order.",
    solution: "A portfolio website backed by an admin where the studio manages interior projects, clients, quotations, and invoices.",
    role: "Caliberont built the website and the admin system.",
    covers: ["Project portfolio", "Clients", "Quotations", "Invoices"],
    linkLabel: "Live site",
  },
  arusu: {
    lead: "A commercial landscaping and garden care website for Geelong and Victoria, with an admin to manage the projects shown on the site.",
    problem: "A garden care business needs its finished work shown clearly online, and needs to update it without a developer each time.",
    solution: "A service website for commercial landscaping and garden care, with an admin where the business adds and manages the projects displayed.",
    role: "Caliberont built the website and the admin system.",
    covers: ["Service website", "Project gallery", "Admin to manage displayed projects"],
    linkLabel: "Live site",
  },
  hrms: {
    lead: "A human resource management portal we are building in-house.",
    problem: "HR work such as employee records and day-to-day processes is often spread across spreadsheets and email.",
    solution: "A single HR portal to bring people management into one system. It is still in development.",
    role: "Caliberont is designing and building this in-house.",
    covers: ["HR management portal"],
    note: "Still in development and not yet released, so there is no live link.",
  },
};
