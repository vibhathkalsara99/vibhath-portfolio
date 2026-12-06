export type SectionId =
  | "home"
  | "education"
  | "skills"
  | "projects"
  | "achievements"
  | "certifications"
  | "beyond"
  | "contact";

export interface NavSection {
  id: SectionId;
  label: string;
}

export interface ProfileIdentity {
  name: string;
  firstName: string;
  brand: string;
  title: string;
  tagline: string;
  location: string;
  email: string;
  phone?: string;
  openTo: string;
  copyrightYear: number;
  links: {
    github: string;
    linkedin: string;
    cv?: string;
    cvDevops?: string;
    twitter?: string;
  };
}

export interface HeroContent {
  status: string;
  focus: string;
  specialty?: string;
  lead: string;
  photo: {
    src?: string;
    alt: string;
    width: number;
    height: number;
    /** Rendered max width in pixels on desktop (default: 480) */
    size?: number;
    /** Optional visual scale multiplier if the image has transparent padding (default: 1) */
    scale?: number;
  };
  badges: string[];
  currentlyBuilding?: {
    name: string;
    text: string;
    url?: string;
  };
}

export interface StatItem {
  id: string;
  value: number;
  decimals?: number;
  suffix?: string;
  label: string;
  note: string;
}

export interface GpaTerm {
  term: string;
  value: number | null;
  deansList?: boolean;
}

export interface EducationStop {
  id: string;
  level: string;
  school: string;
  qualification: string;
  years: string;
  year: string;
  current?: boolean;
  status?: string;
  headline: {
    value: string;
    label: string;
  };
  highlight?: string;
  results: string[];
  logo?: {
    src: string;
    alt: string;
    width: number;
    height: number;
    /** Rendered display size in pixels (default: 60) */
    size?: number;
  };
  gpaPath?: GpaTerm[];
}

export interface SkillItem {
  name: string;
  short?: string;
  icon?: string;
  lightIcon?: string;
  glyph?: string;
  light?: "white" | "invert";
}

export interface SkillGroup {
  id: "backend" | "frontend" | "languages" | "databases" | "devops" | "tools";
  title: string;
  tag?: string;
  items: SkillItem[];
}

export interface TechChip {
  name: string;
  icon?: string;
  glyph?: string;
  light?: "white" | "invert";
}

export interface ProjectItem {
  id: string;
  name: string;
  subtitle: string;
  type: "Group project" | "Self project" | "Hackathon" | "Client project";
  context: string;
  status?: string;
  built: string[];
  tech: TechChip[];
  links: {
    github?: string;
    githubFrontend?: string;
    githubBackend?: string;
    live?: string;
  };
  image?: {
    src: string;
    alt: string;
    width: number;
    height: number;
    fit?: "cover" | "contain";
    bg?: string;
    position?: string;
  };
}

export interface PhotoItem {
  src: string;
  alt: string;
  caption?: string;
}

export type CompetitionResult =
  | "Champion"
  | "Finalist"
  | "Semi-Finalist"
  | "Top 10"
  | "Top 20"
  | "Participant";

export interface CompetitionItem {
  id: string;
  result: CompetitionResult;
  teamLead: boolean;
  event: string;
  organiser: string;
  category: string;
  year: number;
  projectId?: string;
  photos: PhotoItem[];
}

export type CertificationCategory =
  | "DevOps & Cloud"
  | "Web Design"
  | "Networking"
  | "Web Development"
  | "Programming";

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  shortIssuer: string;
  category: CertificationCategory;
  kind: "Course" | "Career Path" | "Certification" | "E-Certificate";
  issued: string;
  description: string;
  topics: string[];
  image?: string;
  badge?: string;
  credentialUrl?: string;
  verificationCode?: string;
}

export type BeyondCategory =
  | "Volunteering"
  | "Exhibitions & Tech"
  | "Community & Leadership"
  | "Life"
  | "Industry Visits";

export interface GalleryItem {
  id: string;
  title: string;
  org: string;
  category: BeyondCategory;
  year: string;
  caption: string;
  src?: string;
  alt?: string;
  focus?: string;
}
