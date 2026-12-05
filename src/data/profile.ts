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
    id: "hackathon-placeholder",
    result: "Champion",
    teamLead: true,
    event: "Inter-University Hackathon",
    organiser: "Tech Society",
    category: "Software Engineering",
    year: 2026,
    projectId: "project-alpha",
    /** Drop event photos at /public/images/competitions/<file>.jpg */
    photos: [],
  },
];

export const certifications: CertificationItem[] = [
  {
    id: "cert-placeholder",
    title: "Cloud & Modern Web Architecture",
    issuer: "Certification Issuer",
    shortIssuer: "Cloud",
    category: "Cloud & Security",
    kind: "Certification",
    issued: "2026",
    description:
      "Placeholder certification entry ready to be replaced with your verified credentials in Phase 6.",
    topics: ["Cloud Infrastructure", "Security", "CI/CD"],
    /** Drop certificate images at /public/certificates/<file>.png */
    image: "/certificates/cert-placeholder.png",
  },
];

export const beyondGallery: GalleryItem[] = [
  {
    id: "beyond-placeholder-1",
    title: "Hackathon Finale & Team Demo",
    org: "Campus Tech Community",
    category: "Competitions",
    year: "2026",
    caption:
      "Placeholder gallery moment ready for your real event, exhibition, and campus photos in Phase 7.",
    /** Drop gallery photos at /public/images/beyond/<file>.jpg */
    src: "/images/beyond/beyond-placeholder-1.jpg",
    alt: "Hackathon Finale & Team Demo",
  },
];
