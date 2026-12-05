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
  title: "Full-Stack Software Engineer",
  tagline:
    "Engineering resilient web platforms, clean APIs, and tactile Next.js interfaces with industrial precision.",
  location: "Sri Lanka",
  email: "hello@vibhath.dev",
  openTo: "Full-stack & backend software engineering opportunities",
  copyrightYear: 2026,
  links: {
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    cv: "/cv/Vibhath_Kalsara_CV.pdf",
  },
};

export const hero: HeroContent = {
  status: "Available for opportunities",
  focus: "Full-Stack",
  specialty: "Next.js · Cloud Systems · Clean Architecture",
  lead: "IT & Software Engineering builder focused on turning complex requirements into scalable backend services and fluid, modern web applications.",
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
    id: "projects",
    value: 12,
    suffix: "+",
    label: "Projects",
    note: "full-stack, cloud & interactive web builds",
  },
  {
    id: "technologies",
    value: 25,
    suffix: "+",
    label: "Technologies",
    note: "languages, frameworks, databases & devops",
  },
  {
    id: "competitions",
    value: 6,
    suffix: "+",
    label: "Competitions",
    note: "hackathons & engineering challenges",
  },
  {
    id: "certifications",
    value: 8,
    suffix: "+",
    label: "Certifications",
    note: "cloud, networking & software credentials",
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
    headline: { value: "8 As & 1 B ", label: "grades" },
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
    id: "backend",
    title: "Backend & APIs",
    tag: "core focus",
    items: [
      { name: "Node.js", glyph: "NJ" },
      { name: "Spring Boot", glyph: "SB" },
      { name: "REST APIs", glyph: "API" },
      { name: "GraphQL", glyph: "GQL" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend & UI",
    items: [
      { name: "Next.js", glyph: "NX" },
      { name: "React", glyph: "RE" },
      { name: "Tailwind CSS", glyph: "TW" },
      { name: "Framer Motion", glyph: "FM" },
    ],
  },
  {
    id: "languages",
    title: "Languages",
    items: [
      { name: "TypeScript", glyph: "TS" },
      { name: "JavaScript", glyph: "JS" },
      { name: "Java", glyph: "JV" },
      { name: "Python", glyph: "PY" },
    ],
  },
  {
    id: "databases",
    title: "Databases",
    items: [
      { name: "PostgreSQL", glyph: "PG" },
      { name: "MySQL", glyph: "SQL" },
      { name: "MongoDB", glyph: "MG" },
      { name: "Redis", glyph: "RD" },
    ],
  },
  {
    id: "devops",
    title: "Cloud & DevOps",
    items: [
      { name: "Docker", glyph: "DK" },
      { name: "Linux", glyph: "LX" },
      { name: "GitHub Actions", glyph: "CI" },
      { name: "Vercel", glyph: "VC" },
    ],
  },
  {
    id: "tools",
    title: "Tools & Workflow",
    items: [
      { name: "Git", glyph: "GT" },
      { name: "Figma", glyph: "FG" },
      { name: "Postman", glyph: "PM" },
      { name: "Prisma", glyph: "PR" },
    ],
  },
];

export const projects: ProjectItem[] = [
  {
    id: "project-alpha",
    name: "Cloud Telemetry Platform",
    subtitle: "Real-Time Observability & Alerting Workspace",
    type: "Self project",
    context: "Featured Architecture Build",
    status: "Ongoing",
    built: [
      "Streaming real-time metrics dashboard with responsive liquid-glass panels and dark/light theming.",
      "Type-safe REST API layer with structured validation, role-based access control, and background workers.",
      "Containerized deployment pipeline with automated linting, typechecking, and CI checks.",
    ],
    tech: [
      { name: "Next.js", icon: "nextjs" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Node.js", icon: "nodejs" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Redis", icon: "redis" },
      { name: "Docker", icon: "docker" },
    ],
    links: {
      github: "https://github.com",
      live: "https://example.com",
    },
    /** Drop 16:10 project screenshots at /public/images/projects/<id>.webp */
    image: {
      src: "/images/projects/project-alpha.webp",
      alt: "Cloud Telemetry Platform preview",
      width: 1600,
      height: 1000,
    },
  },
  {
    id: "project-beta",
    name: "Enterprise Operations Suite",
    subtitle: "Multi-Role Workflow & Real-Time Order Platform",
    type: "Group project",
    context: "University Software Engineering Project",
    built: [
      "Decoupled frontend and backend services with role-based dashboards for admins, staff, and end users.",
      "Live WebSocket status updates paired with secure JWT authentication and automated email notifications.",
      "Indexed relational database schema with caching and cloud media storage integration.",
    ],
    tech: [
      { name: "Spring Boot", icon: "springboot" },
      { name: "React", icon: "react" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "MySQL", icon: "mysql" },
      { name: "Docker", icon: "docker" },
    ],
    links: {
      githubFrontend: "https://github.com",
      githubBackend: "https://github.com",
      live: "https://example.com",
    },
    image: {
      src: "/images/projects/project-beta.webp",
      alt: "Enterprise Operations Suite preview",
      width: 1600,
      height: 1000,
    },
  },
  {
    id: "project-gamma",
    name: "AI Threat & Document Analyzer",
    subtitle: "Automated Verification & Intelligence Assistant",
    type: "Hackathon",
    context: "Inter-University Hackathon · Champion",
    built: [
      "Multi-stage verification pipeline combining structured heuristics, web inspection, and AI synthesis.",
      "Clean interactive analysis dashboard delivering transparent risk breakdowns and audit history.",
      "Designed and shipped end-to-end under 24-hour hackathon constraints with containerized deployment.",
    ],
    tech: [
      { name: "TypeScript", icon: "typescript" },
      { name: "Next.js", icon: "nextjs" },
      { name: "Python", icon: "python" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
    ],
    links: {
      github: "https://github.com",
    },
    image: {
      src: "/images/projects/project-gamma.webp",
      alt: "AI Threat & Document Analyzer preview",
      width: 1600,
      height: 1000,
    },
  },
  {
    id: "project-delta",
    name: "Vibhath.Dev Portfolio",
    subtitle: "Copper Slate Liquid-Glass Engineering Showcase",
    type: "Self project",
    context: "Personal Brand & Design System",
    status: "Live",
    built: [
      "Next.js 16 App Router and Tailwind CSS v4 architecture powered by swappable Copper Slate dark/light tokens.",
      "Custom HTML5 Canvas Elastic Halo Web, organic binary portrait matrix, and Liquid Wordmark Fill intro curtain.",
      "Scroll-lit Education Roadmap, 3+3 animated Skills circuit hub, and interactive Projects Deck with Lightbox zoom.",
    ],
    tech: [
      { name: "Next.js", icon: "nextjs" },
      { name: "React", icon: "react" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "Framer Motion", icon: "framer" },
    ],
    links: {
      github: "https://github.com",
    },
    image: {
      src: "/images/projects/project-delta.webp",
      alt: "Vibhath.Dev Copper Slate portfolio preview",
      width: 1600,
      height: 1000,
    },
  },
];

export const competitions: CompetitionItem[] = [
  {
    id: "hackathon-champion",
    result: "Champion",
    teamLead: true,
    event: "Inter-University AI & Systems Hackathon",
    organiser: "University Tech Society",
    category: "Software Engineering",
    year: 2026,
    projectId: "project-gamma",
    /** Drop event photos at /public/images/competitions/<file>.jpg */
    photos: [
      {
        src: "/images/competitions/champion-stage.jpg",
        alt: "Inter-University AI & Systems Hackathon championship stage",
        caption: "Champions podium moment",
      },
    ],
  },
  {
    id: "cloud-finalist",
    result: "Finalist",
    teamLead: true,
    event: "National Cloud Architecture Challenge",
    organiser: "IEEE Student Branch",
    category: "Cloud & Distributed Systems",
    year: 2025,
    projectId: "project-alpha",
    photos: [
      {
        src: "/images/competitions/cloud-finalist.jpg",
        alt: "National Cloud Architecture Challenge finals",
        caption: "Finalist pitch & architecture demo",
      },
    ],
  },
  {
    id: "fullstack-finalist",
    result: "Finalist",
    teamLead: false,
    event: "HackX Product Innovation Sprint",
    organiser: "Faculty of IT · UoM",
    category: "Full-Stack Web",
    year: 2025,
    projectId: "project-beta",
    photos: [
      {
        src: "/images/competitions/fullstack-finalist.jpg",
        alt: "HackX Product Innovation Sprint finals",
        caption: "Product demo on finals day",
      },
    ],
  },
  {
    id: "algo-semifinalist",
    result: "Semi-Finalist",
    teamLead: false,
    event: "CodeRush Algorithmic Olympiad",
    organiser: "Computer Science Society",
    category: "Algorithms & Data Structures",
    year: 2025,
    photos: [
      {
        src: "/images/competitions/algo-semifinalist.jpg",
        alt: "CodeRush Algorithmic Olympiad",
        caption: "Semi-finals algorithmic round",
      },
    ],
  },
  {
    id: "coding-top10",
    result: "Top 10",
    teamLead: true,
    event: "MoraXtreme 24-Hour Coding Marathon",
    organiser: "IEEE Computer Society · UoM",
    category: "Competitive Programming",
    year: 2024,
    photos: [
      {
        src: "/images/competitions/coding-top10.jpg",
        alt: "MoraXtreme 24-Hour Coding Marathon",
        caption: "Top 10 finish at MoraXtreme",
      },
    ],
  },
  {
    id: "security-top20",
    result: "Top 20",
    teamLead: false,
    event: "CyberShield Capture The Flag",
    organiser: "Sri Lanka Cyber Security Guild",
    category: "Security & Networking",
    year: 2024,
    photos: [
      {
        src: "/images/competitions/security-top20.jpg",
        alt: "CyberShield Capture The Flag",
        caption: "CTF security finals",
      },
    ],
  },
];

export const certifications: CertificationItem[] = [
  {
    id: "cert-cloud-arch",
    title: "Cloud Practitioner & Modern Infrastructure",
    issuer: "Amazon Web Services",
    shortIssuer: "AWS",
    category: "Cloud & Security",
    kind: "Certification",
    issued: "2026",
    description:
      "Core AWS cloud architecture, IAM security fundamentals, serverless compute, and resilient deployment patterns.",
    topics: ["AWS", "IAM", "VPC", "Serverless"],
    /** Drop certificate images at /public/certificates/<file>.png */
    image: "/certificates/cert-cloud-arch.png",
  },
  {
    id: "cert-fullstack-ts",
    title: "Full-Stack TypeScript & Next.js Engineering",
    issuer: "Meta / Coursera",
    shortIssuer: "Meta",
    category: "Web & Programming",
    kind: "Career Path",
    issued: "2025",
    description:
      "End-to-end modern React architecture, server-rendered applications, REST/GraphQL APIs, and automated testing.",
    topics: ["React", "Next.js", "TypeScript", "Testing"],
    image: "/certificates/cert-fullstack-ts.png",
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
