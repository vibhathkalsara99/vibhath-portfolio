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
    tag: "core focus",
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
    id: "project-delta",
    name: "SwiftDrop",
    subtitle: "Enterprise Parcel Delivery & Courier Microservices Platform",
    type: "Group project",
    context: "Level 3 Enterprise Application Development",
    status: "Live",
    built: [
      "Java 21 microservices fronted by a reactive Spring Cloud Gateway enforcing stateless JWT auth, RBAC, and context propagation.",
      "Next.js & React 19 PWA with live STOMP WebSocket parcel tracking, role-based onboarding, and AWS S3 pre-signed delivery proofs.",
      "Unified local and social auth via Google OAuth 2.0, Apple Sign In (JWKS), and Facebook Login with rotating refresh tokens.",
      "Dockerized PostgreSQL 15 stack, OpenAPI 3 / Swagger docs, 89 JUnit 5 & Vitest tests, and automated GitHub Actions CI.",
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
    },
    image: {
      src: "/images/projects/project-delta.webp",
      alt: "Swiftdrop home page",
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
      { name: "Java 21", icon: "java" },
      { name: "Spring Boot", icon: "springboot" },
      { name: "Next.js", icon: "nextjs" },
      { name: "React 19", icon: "react" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "JWT", icon: "jwt" },
      { name: "Docker", icon: "docker" },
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
        src: "/images/competitions/hackx11.png",
        alt: "CodeRush Algorithmic Olympiad",
        caption: "Semi-finals algorithmic round",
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
        src: "/images/competitions/moraxtreme 1.png",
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
        src: "/images/competitions/spritx 1.png",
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
    /** Paste your Credly / issuer verification link here */
    credentialUrl: "https://www.credly.com/badges/64895d3e-e5c0-4f47-a72f-3fa1fc58bd7f/linked_in_profile",
  },
  {
    id: "cert-fullstack-ts",
    title: "Network Technician Career Path",
    issuer: "Cisco Networking Academy",
    shortIssuer: "Cisco",
    category: "Networking",
    kind: "Career Path",
    issued: "2026",
    description:
      "End-to-end modern React architecture, server-rendered applications, REST/GraphQL APIs, and automated testing.",
    topics: ["React", "Next.js", "TypeScript", "Testing"],
    image: "/certificates/cert-fullstack-ts.png",
    credentialUrl: "https://www.credly.com/",
  },
  {
    id: "cert-spring-backend",
    title: "Microservices & Spring Boot Backend Systems",
    issuer: "Oracle / University Track",
    shortIssuer: "Java",
    category: "Web & Programming",
    kind: "Course",
    issued: "2025",
    description:
      "Production Java services, Spring Security JWT auth, JPA relational modeling, and containerized REST workflows.",
    topics: ["Java", "Spring Boot", "PostgreSQL", "Docker"],
    image: "/certificates/cert-spring-backend.png",
    credentialUrl: "https://www.credly.com/",
  },
  {
    id: "cert-networking-ccna",
    title: "Enterprise Networking, Routing & Switching",
    issuer: "Cisco Networking Academy",
    shortIssuer: "Cisco",
    category: "Networking",
    kind: "Certification",
    issued: "2025",
    description:
      "IPv4/IPv6 subnetting, VLAN switching, routing protocols, firewall policies, and enterprise network diagnostics.",
    topics: ["TCP/IP", "Routing", "VLANs", "Network Security"],
    image: "/certificates/cert-networking-ccna.png",
    credentialUrl: "https://www.credly.com/",
  },
  {
    id: "cert-cyber-ops",
    title: "Application Security & DevSecOps Foundations",
    issuer: "Google Cloud Skills",
    shortIssuer: "Google",
    category: "Cloud & Security",
    kind: "E-Certificate",
    issued: "2025",
    description:
      "OWASP threat modeling, container hardening, secret management, and zero-trust API security pipelines.",
    topics: ["OWASP", "Zero Trust", "Docker", "CI/CD"],
    image: "/certificates/cert-cyber-ops.png",
    credentialUrl: "https://www.credly.com/",
  },
  {
    id: "cert-ai-systems",
    title: "Applied Machine Learning & LLM Workflows",
    issuer: "DeepLearning.AI",
    shortIssuer: "AI",
    category: "AI & Data",
    kind: "Course",
    issued: "2026",
    description:
      "Supervised learning pipelines, vector retrieval systems, structured prompt engineering, and evaluation metrics.",
    topics: ["Python", "RAG", "Embeddings", "Evaluation"],
    image: "/certificates/cert-ai-systems.png",
    credentialUrl: "https://www.credly.com/",
  },
];

export const beyondGallery: GalleryItem[] = [
  {
    id: "beyond-1",
    title: "Hackathon Finale & Team Demo",
    org: "University Tech Society",
    category: "Competitions",
    year: "2026",
    caption:
      "Pitching our full-stack build to the finals panel after 24 hours of non-stop engineering.",
    /** Drop gallery photos at /public/images/beyond/<file>.jpg */
    src: "/images/beyond/beyond-1.jpg",
    alt: "Hackathon Finale & Team Demo",
  },
  {
    id: "beyond-2",
    title: "Faculty Tech Exhibition Booth",
    org: "Faculty of IT · UoM",
    category: "Exhibitions & Tech",
    year: "2025",
    caption:
      "Showcasing live interactive demos and hardware prototypes to industry guests and students.",
    src: "/images/beyond/beyond-2.jpg",
    alt: "Faculty Tech Exhibition Booth",
  },
  {
    id: "beyond-3",
    title: "Developer Workshop & Mentoring",
    org: "Campus Developer Community",
    category: "Community & Leadership",
    year: "2025",
    caption:
      "Leading a hands-on session on modern TypeScript, Git workflows, and backend API design.",
    src: "/images/beyond/beyond-3.jpg",
    alt: "Developer Workshop & Mentoring",
  },
  {
    id: "beyond-4",
    title: "Late-Night Architecture Sprint",
    org: "Engineering Squad",
    category: "Competitions",
    year: "2025",
    caption:
      "Whiteboarding distributed systems and stress-testing endpoints before the submission clock.",
    src: "/images/beyond/beyond-4.jpg",
    alt: "Late-Night Architecture Sprint",
  },
  {
    id: "beyond-5",
    title: "Campus Club Organizing Committee",
    org: "IEEE Student Branch · UoM",
    category: "Community & Leadership",
    year: "2024",
    caption:
      "Coordinating logistics, problem statements, and judging pipelines for 200+ participants.",
    src: "/images/beyond/beyond-5.jpg",
    alt: "Campus Club Organizing Committee",
  },
  {
    id: "beyond-6",
    title: "Hill Country Trail & Photography",
    org: "Badulla · Sri Lanka",
    category: "Creative & Life",
    year: "2024",
    caption:
      "Stepping away from screens to recharge with misty sunrise hikes and landscape photography.",
    src: "/images/beyond/beyond-6.jpg",
    alt: "Hill Country Trail & Photography",
  },
];
