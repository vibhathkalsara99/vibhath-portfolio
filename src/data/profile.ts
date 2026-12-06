import type {
  CertificationItem,
  CompetitionItem,
  EducationStop,
  GalleryItem,
  HeroContent,
  ProfileIdentity,
  ProjectItem,
  SkillGroup,
  StatItem,
} from "@/types/portfolio";

/**
 * Single source of truth for all portfolio content.
 * Replace placeholder entries with your real CV, projects, achievements, and photos phase by phase.
 */

export const profile: ProfileIdentity = {
  name: "Vibhath Kalsara",
  firstName: "Vibhath",
  brand: "Vibhath.Dev",
  title: "Software Engineer | Cloud & Devops",
  tagline:
    "Engineering resilient web platforms, clean APIs, and tactile Next.js interfaces with industrial precision.",
  location: "Sri Lanka",
  email: "vibhathkrathnayaka25@gmail.com",
  phone: "+94 71 864 2069",
  openTo: "Full-stack & backend software engineering opportunities",
  copyrightYear: 2026,
  links: {
    github: "https://github.com/vibhathkalsara99",
    linkedin: "https://www.linkedin.com/in/vibhath-kalsara",
    cv: "/cv/SE Internship CV.pdf",
    /** Drop your DevOps CV PDF in /public/cv/ and match the filename here */
    cvDevops: "/cv/Devops Internship CV.pdf",
  },
};

export const hero: HeroContent = {
  status: "Available for opportunities",
  focus: "",
  specialty: "Focused on backend Engineering & DevOps",
  lead: "3 rd Year IT Undergraduate at University of Moratuwa.Passionate about turning ideas into scalable software solutions, through clean engineering, cloud technologies, and automation.",
  photo: {
    /** Drop your portrait photo at /public/images/portrait.webp (or update the extension here) */
    src: "/images/profile image.png",
    alt: "Vibhath Kalsara portrait",
    width: 2000,
    height: 2200,
    size: 700,
    scale: 1,
  },
  badges: ["Next.js 16 · TS", "Liquid Glass UI"],
};

export const stats: StatItem[] = [
  {
    id: "cgpa",
    value: 3.61,
    decimals: 2,
    suffix: "/ 4.00",
    label: "Current CGPA",
    note: "Dean's List in Level 2 Semester 1",
  },
  {
    id: "projects",
    value: 5,
    suffix: "+",
    label: "Projects",
    note: "Full-Stack Development | Cloud & DevOps | IoT Solutions",
  },
  {
    id: "technologies",
    value: 29,
    suffix: "+",
    label: "Technologies",
    note: "Languages, frameworks, databases & Devops tools",
  },
  {
    id: "competitions",
    value: 6,
    suffix: "+",
    label: "Competitions",
    note: "1 Championship, 2 Finalists, 2 Semi Finalists",
  },
];

export const educationRoad = {
  next: "Internship",
  start: {
    year: "2014",
    place: "Badulla Central College, Badulla",
  },
};

export const education: EducationStop[] = [
  {
    id: "uni",
    level: "University",
    current: true,
    school: "University of Moratuwa",
    qualification: "B.Sc. (Hons) in Information Technology",
    years: "2023 – Present",
    year: "2026",
    status: "Undergraduate · Active",
    headline: { value: "3.61", label: "CGPA / 4.00" },
    results: [],
    /** Drop your university logo at /public/images/logos/university.png */
    logo: {
      src: "/images/logos/Uom Logo.png",
      alt: "University logo",
      width: 300,
      height: 300,
      size: 100,
    },
    gpaPath: [
      { term: "S1", value: 3.48 },
      { term: "S2", value: 3.62 },
      { term: "S3", value: 3.81, deansList: true },
      { term: "S4", value: 3.59 },
      { term: "S5", value: null },
    ],
  },
  {
    id: "al",
    level: "Advanced Level",
    school: "Badulla Central College",
    qualification: "G.C.E. A/L · Physical Science",
    years: "2022",
    year: "2022",
    headline: { value: "1.56", label: "Z-Score" },
    results: ["Physics: B", "Chemistry: B", "Combined Mathematics: B"],
    /** Drop your school crest at /public/images/logos/school.png */
    logo: {
      src: "/images/logos/School Logo.png",
      alt: "School crest",
      width: 240,
      height: 300,
      size: 100,
    },
  },
  {
    id: "ol",
    level: "Ordinary Level",
    school: "Badulla Central College",
    qualification: "G.C.E. O/L",
    years: "2019",
    year: "2019",
    headline: { value: "8 A's & 1 B ", label: "grades" },
    results: [],
    logo: {
      src: "/images/logos/School Logo.png",
      alt: "School crest",
      width: 240,
      height: 300,
      size: 100,
    },
  },
];

export const skillGroups: SkillGroup[] = [
  {
    id: "languages",
    title: "Languages",
    items: [
      { name: "Java", glyph: "JV" },
      { name: "JavaScript", glyph: "JS" },
      { name: "TypeScript", glyph: "TS" },
      { name: "C", glyph: "C" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend Development",
    items: [
      { name: "React.js", glyph: "RE" },
      { name: "React Native", glyph: "RN" },
      { name: "Tailwind CSS", glyph: "TW" },
      { name: "Next.js", glyph: "NX" },
      { name: "HTML", glyph: "HT" },
      { name: "CSS", glyph: "CS" },
    ],
  },
  {
    id: "backend",
    title: "Backend Development",
    items: [
      { name: "Spring Boot", glyph: "SB" },
      { name: "Node.js", glyph: "NJ" },
      { name: "REST APIs", glyph: "API" },
      { name: "JWT", glyph: "JWT" },
      { name: "WebSockets", glyph: "WS" },
    ],
  },
  {
    id: "databases",
    title: "Databases",
    items: [
      { name: "MySQL", glyph: "SQL" },
      { name: "MongoDB", glyph: "MG" },
      { name: "PostgreSQL", glyph: "PG" },
    ],
  },
  {
    id: "devops",
    title: "DevOps & Cloud",
    items: [
      { name: "Linux", glyph: "LX" },
      { name: "Docker", glyph: "DK" },
      { name: "Git Actions", glyph: "CI" },
      { name: "AWS", glyph: "AWS" },
      { name: "Grafana", glyph: "GF" },
    ],
  },
  {
    id: "tools",
    title: "Tools & Platforms",
    items: [
      { name: "Git", glyph: "GT" },
      { name: "GitHub", glyph: "GH" },
      { name: "Postman", glyph: "PM" },
      { name: "Swagger", glyph: "SW" },
      { name: "Expo", glyph: "EX" },
      { name: "Figma", glyph: "FG" },
    ],
  },
];

export const projects: ProjectItem[] = [
  {
    id: "project-alpha",
    name: "Serve Sync",
    subtitle: "Multi-Branch Restaurant Management System",
    type: "Group project",
    context: "Level 2 Software Development Project",
    status: "",
    built: [
      "QR table ordering and online ordering supporting dine-in, pickup, and delivery across multiple isolated restaurant branches.",
      "Role-based dashboards for admins, managers, chefs, receptionists, and delivery staff with live kitchen queues, table reservations, and inventory sync.",
      "Real-time STOMP WebSocket order status updates, Stripe Checkout payments with automated webhook verification, and async Gmail/SMS alerts.",
      "Dynamic QR session management, automated reservation expiration schedulers, Redis & ETag caching, and AWS S3 + Cloudinary media uploads.",
    ],
    tech: [
      { name: "Java", icon: "java" },
      { name: "Spring Boot", icon: "springboot" },
      { name: "React", icon: "react" },
      { name: "React Native", icon: "react" },
      { name: "MySQL", icon: "mysql" },
      { name: "JWT", icon: "jwt" },
      { name: "WebSockets", icon: "websockets" },
      { name: "Docker", icon: "docker" },
    ],
    links: {
      githubFrontend: "https://github.com/Byte-knight-team/BK_SP_Frontend.git",
      githubBackend: "https://github.com/Byte-knight-team/BK_SP_Backend",
      live: "https://cravehouse.netlify.app/",
    },
    /** Drop 16:10 project screenshots at /public/images/projects/<id>.webp */
    image: {
      src: "/images/projects/ServeSync Home Page.png",
      alt: "Serve Sync preview",
      width: 1600,
      height: 1000,
    },
  },
  {
    id: "project-beta",
    name: "TrushLense LK",
    subtitle: "Scam Decision-Support & Threat Intelligence Platform",
    type: "Group project",
    context: "CodeSplash '26 Hackathon",
    built: [
      "5-layer defense pipeline with Tesseract.js OCR, Sri Lanka scam heuristics, Safe Browsing checks, and Playwright URL detonation.",
      "Hard-invariant decision arbiter paired with dual-stage Gemini AI for explainable verdicts in English, Sinhala, and Singlish.",
      "Crowdsourced citizen reporting with automatic URL defanging, cooldown deduplication, and privacy-first PII sanitization.",
      "Moderator dashboard with Bayesian threat corroboration, PostgreSQL RLS, circuit breakers, and SHA-256 hash-chained audit logs.",
    ],
    tech: [
      { name: "TypeScript", icon: "typescript" },
      { name: "React 19", icon: "react" },
      { name: "Node.js", icon: "nodejs" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Docker", icon: "docker" },
      { name: "Swagger", icon: "swagger" },
      { name: "JWT", icon: "jwt" },
    ],
    links: {
      github: "https://github.com/vibhathkalsara99/byte-knights-codesplash.git",
      live: "https://trustlenslk.vercel.app/",
    },
    image: {
      src: "/images/projects/trustlense home page.png",
      alt: "Trustlense LK home page preview",
      width: 1600,
      height: 1000,
    },
  },
  {
    id: "project-delta",
    name: "SwiftDrop",
    subtitle: "Enterprise Parcel Delivery & Courier Microservices Platform",
    type: "Group project",
    context: "Level 3 Enterprise Application Development",
    status: "Live",
    built: [
      "Island-wide parcel booking for customers and e-commerce merchants with zone-based dynamic pricing, instant quotes, and live tracking.",
      "Role-based portals for customers, merchants, couriers, and admins covering pickup assignment, route execution, and delivery photo proofs.",
      "Admin partner onboarding and approval workflows for verifying merchant registrations, courier licenses, vehicles, and dispatch reports.",
      "Automated status alerts, reliable merchant webhook integrations with retry logs, and an AI assistant for instant parcel & pricing help.",
    ],
    tech: [
      { name: "Java 21", icon: "java" },
      { name: "Spring Boot", icon: "springboot" },
      { name: "Next.js", icon: "nextjs" },
      { name: "React 19", icon: "react" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "JWT", icon: "jwt" },
      { name: "Docker", icon: "docker" },
    ],
    links: {
      github: "https://github.com/Nyxora10/nyxora-swiftdrop",
      live: "https://swiftdrop-nyxora.duckdns.org/",
    },
    image: {
      src: "/images/projects/swiftdrop 1.png",
      alt: "Swiftdrop home page",
      width: 1600,
      height: 1000,
    },
  },
  {
    id: "project-portfolio",
    name: "Vibhath.Dev",
    subtitle: "Interactive Developer Portfolio & Personal Showcase",
    type: "Self project",
    context: "Personal Brand & Web Engineering",
    status: "Live",
    built: [
      "Custom Copper Slate dual-theme design system featuring liquid-glass surfaces, animated constellation canvas, and a replayable terminal boot intro.",
      "Interactive showcase modules including a scroll-driven academic roadmap, sliding horizontal projects deck, and an inertia-damped dual-row photo gallery.",
      "View-only certificate & digital badge inspectors, one-click verification code copy, dual role-specific resume previews, and portrait-aware media framing.",
      "End-to-end contact API powered by Resend with Zod validation, honeypot spam protection, per-IP rate limiting, and media hotlink protection.",
    ],
    tech: [
      { name: "Next.js 16", icon: "nextjs" },
      { name: "React 19", icon: "react" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "Framer Motion", icon: "framer" },
      { name: "Vercel", icon: "vercel" },
    ],
    links: {
      github: "https://github.com/vibhathkalsara99/vibhath-portfolio",
      /** Add your live hosted URL once deployed */
    },
    /** Drop a 16:10 screenshot at /public/images/projects/portfolio.png */
    image: {
      src: "/images/projects/Portfolio.png",
      alt: "Vibhath.Dev portfolio preview",
      width: 1600,
      height: 1000,
    },
  },
  {
    id: "project-gamma",
    name: "AgroSense",
    subtitle: "Agricultural Decision-Support Platform",
    type: "Group project",
    context: "Devthon 3.0 - Hackathon",
    built: [
      "Personalized Yala/Maha farmer dashboard delivering hyperlocal OpenWeatherMap forecasts, severity-classified alerts, and automated crop risk scoring with recommendations.",
      "District-filterable agricultural market price tracker, stage-by-stage crop cultivation guides with DO/DON'T tips, and crop-specific fertilizer guidance.",
      "Interactive React Leaflet agricultural office map, jsPDF exportable reports, and two-step farmer onboarding with Cloudinary photo uploads.",
      "Isolated Farmer and Admin JWT authentication with a full Admin CRUD panel managing crops, districts, market prices, fertilizers, and support requests.",
    ],
    tech: [
      { name: "TypeScript", icon: "typescript" },
      { name: "Next.js", icon: "nextjs" },
      { name: "Python", icon: "python" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
    ],
    links: {
      githubFrontend: "https://github.com/Fourth-X-Born/agro-sense-frontend.git",
      githubBackend: "https://github.com/Fourth-X-Born/agro-sense-backend.git",
      live: "https://agrosense-web.netlify.app/",
    },
    image: {
      src: "/images/projects/Agrosense home page.png",
      alt: "AgroSense home pagepreview",
      width: 1600,
      height: 1000,
    },
  },
  {
    id: "project-charlie",
    name: "NexPulse",
    subtitle: "Automated Service Monitoring & Reliability Tracking Platform",
    type: "Self project",
    context: "Devops & Automation",
    status: "Ongoing",
    built: [
      "Centralized HTTP endpoint monitoring with configurable intervals, automated health checks, latency tracking, and availability metrics.",
      "Historical uptime logs, percentage calculations, and interactive response-time dashboards for spotting degradation and downtime trends.",
      "Automated incident detection with custom failure thresholds, outage/recovery tracking, and instant alerts when services go down.",
      "Endpoint lifecycle management with expected status validation, timeout controls, and strict URL validation to block SSRF attacks.",
    ],
    tech: [
      { name: "React", icon: "react" },
      { name: "Node.js", icon: "nodejs" },
      { name: "MongoDB", icon: "mongodb" },
      { name: "Docker", icon: "docker" },
      { name: "AWS", icon: "aws" },
      { name: "Terraform", icon: "terraform" },
      { name: "Prometheus", icon: "prometheus" },
      { name: "Grafana", icon: "grafana" },
    ],
    links: {
      github: "https://github.com/vibhathkalsara99/uptime-monitor-infrastructure",
    },
    image: {
      src: "/images/projects/Nexpulse home page.png",
      alt: "Nexpulse home page",
      width: 1600,
      height: 1000,
    },
  },
  {
    id: "project-bravo",
    name: "CashMaster 6688",
    subtitle: "Automated Coin & Note Sorter Machine",
    type: "Group project",
    context: "Microcontroller based system development | IoT",
    status: "Completed",
    built: [
      "Automated currency sorting and secure storage system combining embedded control, computer vision, and automation (5-member team lead).",
      "Custom EasyEDA PCB integrating Arduino control, sensor arrays, LCD feedback, relay switching, and regulated 5V/12V power circuits.",
      "Precision CoreXY sorting mechanism driven by NEMA 17 stepper motors, A4988 stepper drivers, and endstop limit switches.",
      "Dedicated power distribution architecture engineered for stable voltage regulation and reliable continuous hardware operation.",
    ],
    tech: [
      { name: "Arduino", icon: "arduino" },
      { name: "Raspberry Pi", icon: "raspberrypi" },
      { name: "Computer Vision", icon: "opencv" },
      { name: "EasyEDA", icon: "easyeda" },
    ],
    links: {
      github: "https://github.com/vibhathkalsara99/Group_Project_CashMaster_6688",
      live: "https://hardware-project-be.web.app/index.html",
    },
    image: {
      src: "/images/projects/Cashmaster web ui.png",
      alt: "Cashmaster web ui preview",
      width: 1600,
      height: 1000,
    },
  },
];

export const competitions: CompetitionItem[] = [
  {
    id: "hackathon-champion",
    result: "Champion",
    teamLead: false,
    event: "CodeSplash '26",
    organiser: "Computer Science Students' Association, University of Kelaniya",
    category: "Inter University Ideathalon & Hackathon",
    year: 2026,
    projectId: "project-beta",
    /** Drop event photos at /public/images/competitions/<file>.jpg */
    photos: [
      {
        src: "/images/competitions/CodeSplash 1.jpg",
        alt: "Inter University Ideathalon & Hackathon championship stage",
        caption: "Champions podium moment",
      },
    ],
  },
  {
    id: "cloud-finalist",
    result: "Finalist",
    teamLead: false,
    event: "CodeRally 7.0",
    organiser: "Informatics Institute of Technology (IIT)",
    category: "Coding Competition",
    year: 2026,
    projectId: "null",
    photos: [
      {
        src: "/images/competitions/coderally 1.jpeg",
        alt: "Team ByteKnights at IIT",
        caption: "Team Byteknights",
      },
    ],
  },
  {
    id: "fullstack-finalist",
    result: "Finalist",
    teamLead: false,
    event: "J'PuraXtreme 3.0",
    organiser: "IEEE Computer Society SBC, University of Sri Jayewardenepura",
    category: "Coding Competition",
    year: 2026,
    projectId: "nulll",
    photos: [
      {
        src: "/images/competitions/jpuraxtreme 1.jpg",
        alt: "Award Ceremony",
        caption: "Award Ceremony",
      },
    ],
  },
  {
    id: "algo-semifinalist",
    result: "Semi-Finalist",
    teamLead: false,
    event: "hackX 11.0",
    organiser: "Industrial Management Science Students' Association, University of Kelaniya",
    category: "Inter-University Startup Challenge",
    year: 2026,
    photos: [
      {
        src: "/images/competitions/hackx2.png",
        alt: "Semi Finalists Certificate",
        caption: "Certificate of Appreciation",
      },
    ],
  },
  {
    id: "coding-top10",
    result: "Semi-Finalist",
    teamLead: true,
    event: "Devthon 3.0",
    organiser: "Rotaract Club of University of Moratuwa",
    category: "Ideathon & Web Development",
    year: 2025,
    photos: [
      {
        src: "/images/competitions/Devthon Semi-Finalists.jpeg",
        alt: "Semi Finalist announcement",
        caption: "Semi Finalist Announcement",
      },
    ],
  },
  {
    id: "participant-1",
    result: "Participant",
    teamLead: false,
    event: "MoraXtreme 10.0 ",
    organiser: "IEEE Student Branch & IEEE Computer Society SBC, University of Moratuwa",
    category: "Competitive Programming",
    year: 2025,
    photos: [
      {
        src: "/images/competitions/moraxtreme2.png",
        alt: "Certificate of Participation",
        caption: "Certificate of Participation",
      },
    ],
  },
  {
    id: "participant-2",
    result: "Participant",
    teamLead: false,
    event: "SpiritX 2025",
    organiser: "MoraSpirit 360, University of Moratuwa",
    category: "Inter-University Development Competition",
    year: 2025,
    photos: [
      {
        src: "/images/competitions/spritx2.png",
        alt: "Certificate of Participation",
        caption: "Certificate of Participation",
      },
    ],
  },
];

export const certifications: CertificationItem[] = [
  {
    id: "cert-cloud-arch",
    title: "Network Technician Career Path",
    issuer: "Cisco Networking Academy",
    shortIssuer: "Cisco",
    category: "Networking",
    kind: "Certification",
    issued: "2026",
    description:
      "Hands-on foundations in IPv4/IPv6 networking, Ethernet switching, wireless routing, DNS/DHCP services, and network troubleshooting.",
    topics: ["IPv4 / IPv6", "Ethernet", "DNS & DHCP", "Routing", "Network Security"],
    /** Drop certificate images at /public/certificates/<file>.png */
    image: "/certificates/cisco cert.png",
    /** Drop digital badge image at /public/certificates/<file>.png */
    badge: "/certificates/cisco.png",
    /** Paste your Credly / issuer verification link here */
    credentialUrl: "https://www.credly.com/badges/64895d3e-e5c0-4f47-a72f-3fa1fc58bd7f/linked_in_profile",
  },
  {
    id: "cert-devops",
    title: "OPS(DevOps/TechOps) Practitioner Masterclass",
    issuer: "IDET - Institute of Digital Engineering Technology",
    shortIssuer: "IDET",
    category: "DevOps & Cloud",
    kind: "Certification",
    issued: "2026",
    description:
      "Practical training in Linux administration, shell scripting, SSH networking, containers, infrastructure automation, monitoring, and Kubernetes fundamentals.",
    topics: ["Linux", "Shell Scripting", "Containers", "Automation", "Kubernetes"],
    image: "/certificates/IDET 1.jpeg",
    badge: "/certificates/IDET 2.png",
    credentialUrl: "https://credentials.certdirectory.io/verify/CRD-J25D9PHG",
  },
  {
    id: "cert-web-dev1",
    title: "Web Development",
    issuer: "Sololearn",
    shortIssuer: "Sololearn",
    category: "Web Development",
    kind: "Course",
    issued: "2025",
    description:
      "Foundational web engineering covering semantic HTML structure, responsive CSS styling and layouts, and interactive JavaScript with DOM manipulation and event handling.",
    topics: ["HTML5", "CSS3", "JavaScript", "Responsive Design", "DOM"],
    image: "/certificates/web dev2.png",
    credentialUrl: "https://www.sololearn.com/certificates/CC-0046DG6I",
  },
  {
    id: "cert-web-dev2",
    title: "Foundations of Web Development",
    issuer: "Udemy",
    shortIssuer: "Udemy",
    category: "Web Development",
    kind: "Course",
    issued: "2025",
    description:
      "Frontend foundations spanning HTML5/CSS3 styling, Bootstrap grids and UI components, JavaScript DOM and events, and React components, props, and useState.",
    topics: ["HTML5 & CSS3", "Bootstrap", "JavaScript", "DOM", "React"],
    image: "/certificates/web dev1.png",
    credentialUrl: "https://www.udemy.com/certificate/UC-84cefc52-fb7e-409d-ac3a-00bb154ac12f/",
  },
  {
    id: "cert-web-design",
    title: "Web Design with AI For Beginners",
    issuer: "Elearning.lk",
    shortIssuer: "Elearning.lk",
    category: "Web Design",
    kind: "Course",
    issued: "2024",
    description:
      "12-week program covering UI/UX wireframing, AI-assisted design, responsive HTML/CSS, JavaScript, Bootstrap, jQuery, WordPress customization, and SEO optimization.",
    topics: ["UI/UX", "HTML & CSS", "Bootstrap & jQuery", "WordPress", "SEO"],
    image: "/certificates/web design 1.jpg",
    credentialUrl: "https://elearning.lk/uploads/user/certificates/8bdvcro8wnag8tj5z9a51725285880.jpg",
  },
  {
    id: "cert-uom1",
    title: "Python for Beginners",
    issuer: "University of Moratuwa",
    shortIssuer: "CODL-UOM",
    category: "Programming",
    kind: "Course",
    issued: "2024",
    description:
      "Core Python programming foundations covering syntax, data types, control flow, functions, built-in data structures, file handling, and structured problem solving.",
    topics: ["Python", "Control Flow", "Functions", "Data Structures", "File I/O"],
    image: "/certificates/python 1.png",
    credentialUrl: "https://open.uom.lk/verify",
    verificationCode: "AGYyy9LyVh",
  },
];

export const beyondGallery: GalleryItem[] = [
  {
    id: "beyond-1",
    title: "Data & Operations Volunteer",
    org: "Disaster Management Centre (DMC)",
    category: "Volunteering",
    year: "2025",
    caption:
      "During Cyclone Ditwah",
    /** Drop gallery photos at /public/images/beyond/<file>.jpg */
    src: "/images/beyond/Dmc1.jpg",
    alt: "At DMC , Colombo 7",
  },
  {
    id: "beyond-2",
    title: "Fit Expo 2025",
    org: "Faculty of IT · UoM",
    category: "Exhibitions & Tech",
    year: "2025",
    caption:
      "Showcasing live interactive demos and hardware prototypes to industry guests and students.",
    src: "/images/beyond/fitexpo2.jpg",
    alt: "Faculty Tech Exhibition",
  },
  {
    id: "beyond-3",
    title: "Fit Expo 2025",
    org: "Faculty of IT · UoM",
    category: "Community & Leadership",
    year: "2025",
    caption:
      "Leading Team Wired Wizards to showcase our project at fit Expo 2025",
    src: "/images/beyond/fitexpo1.jpg",
    alt: "Developer Workshop & Mentoring",
  },
  {
    id: "beyond-4",
    title: "Fit Expo 2025",
    org: "Faculty of IT · UoM",
    category: "Community & Leadership",
    year: "2025",
    caption:
      "Receiving certificates of appreciation for being a part of Fit Expo 2025",
    src: "/images/beyond/fitexpo2.jpeg",
    alt: "Faculty Tech Exhibition",
  },
  {
    id: "beyond-5",
    title: "SLRMUN 2025",
    org: "Rotaract Club · UoM",
    category: "Volunteering",
    year: "2025",
    caption:
      "Volunteered as Organizing Committee member for SLRMUN 2025",
    src: "/images/beyond/slrmun2.jpg",
    alt: "SLRMUN 2025",
  },
  {
    id: "beyond-6",
    title: "SLRMUN 2025",
    org: "Rotaract Club · UoM",
    category: "Volunteering",
    year: "2025",
    caption:
      "Volunteered as Organizing Committee member for SLRMUN 2025",
    src: "/images/beyond/slrmun.jpg",
    alt: "SLRMUN 2025",
  },
  {
    id: "beyond-7",
    title: "FIT Sixers 2025",
    org: "IT Faculty Students Union · UoM",
    category: "Life",
    year: "2025",
    caption:
      "Volunteered as Organizing Committee member for FIT Sixers 2025",
    src: "/images/beyond/fitsixes.jpg",
    alt: "FIT Sixers 2025",
  },
  {
    id: "beyond-8",
    title: "Codesplash 2026",
    org: "Computer Science Students' Association · UoK",
    category: "Exhibitions & Tech",
    year: "2026",
    caption:
      "Pitching our project TrustLenseLK at Codesplash 2026 Finals",
    src: "/images/beyond/codesplash1.jpg",
    alt: "Codesplash 2026 Finals",
  },
  {
    id: "beyond-9",
    title: "Codesplash 2026",
    org: "Computer Science Students' Association · UoK",
    category: "Exhibitions & Tech",
    year: "2026",
    caption:
      "Team Byte Knights - Champions",
    src: "/images/beyond/codesplash.jpeg",
    alt: "Codesplash 2026 Finals",
  },
  {
    id: "beyond-10",
    title: "Devthon 3.0",
    org: "Rotaract Club · UoM",
    category: "Community & Leadership",
    year: "2025",
    caption:
      "Participating Devthon 3.0 workshop as Team Lead",
    src: "/images/beyond/devthon.png",
    alt: "Devthon 3.0 workshop",
  },
  {
    id: "beyond-11",
    title: "J'PuraXtreme 3.0",
    org: "IEEE Computer Society SBC · UoJ",
    category: "Exhibitions & Tech",
    year: "2026",
    caption:
      "Engaging with participants at J'PuraXtreme 3.0 Finals",
    src: "/images/beyond/jpura1.jpg",
    alt: "J'PuraXtreme 3.0 Finals",
  },
  {
    id: "beyond-12",
    title: "J'PuraXtreme 3.0",
    org: "IEEE Computer Society SBC · UoJ",
    category: "Exhibitions & Tech",
    year: "2026",
    caption:
      "Solving coding problems with team at J'PuraXtreme 3.0 Finals",
    src: "/images/beyond/jpura2.jpg",
    alt: "J'PuraXtreme 3.0 Finals",
  },
  {
    id: "beyond-13",
    title: "Industry Visit",
    org: "EFutures",
    category: "Industry Visits",
    year: "2025",
    caption:
      "Gaining industry exposure and insights at EFutures",
    src: "/images/beyond/efutures.jpg",
    alt: "EFutures Visit",
  },
  {
    id: "beyond-14",
    title: "Industry Visit",
    org: "Epic Lanka",
    category: "Industry Visits",
    year: "2024",
    caption:
      "With Epic lanka crew",
    src: "/images/beyond/epic.jpg",
    alt: "Epic Lanka Visit",
  },
  {
    id: "beyond-15",
    title: "Annual Pirith Ceremony",
    org: "Faculty of IT",
    category: "Life",
    year: "2025",
    caption:
      "Participated in annual Pirith ceremony decorations with friends",
    src: "/images/beyond/pirith2.jpeg",
    alt: "Pirith Ceremony",
  },
  {
    id: "beyond-16",
    title: "IEEE Open Week 2025",
    org: "IEEE . UoM ",
    category: "Life",
    year: "2025",
    caption:
      "Participated in IEEE Open Week 2025",
    src: "/images/beyond/IEE.jpg",
    alt: "IEEE Open Week 2025",
  },
  {
    id: "beyond-17",
    title: "Web3 Ceylon 2025",
    org: "Rotaract Club. UoM ",
    category: "Life",
    year: "2025",
    caption:
      "Participating to a workshop about Web3 technologies",
    src: "/images/beyond/web3.jpg",
    alt: "Web3 Ceylon 2025",
  },
  {
    id: "beyond-18",
    title: "Hackx 11.0",
    org: "Industrial Management Science Students' Association. UoK ",
    category: "Exhibitions & Tech",
    year: "2026",
    caption:
      "Pitching project TrustLenseLK at Hackx 11.0 Semi-Finals",
    src: "/images/beyond/hackx.jpeg",
    alt: "Hackx 11.0 Semi-Finals",
  },


];
