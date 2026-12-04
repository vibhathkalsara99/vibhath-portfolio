import { profile } from "@/data/profile";
import type { NavSection } from "@/types/portfolio";

/** Ordered sections synced between Navbar scroll-spy and page.tsx. */
export const SECTIONS: readonly NavSection[] = [
  { id: "home", label: "Home" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "achievements", label: "Achievements" },
  { id: "certifications", label: "Certifications" },
  { id: "beyond", label: "Beyond Code" },
  { id: "contact", label: "Contact" },
] as const;

export const siteConfig = {
  name: profile.name,
  brand: profile.brand,
  role: profile.title,
  description: profile.tagline,
  email: profile.email,
  copyrightYear: profile.copyrightYear,
  navItems: SECTIONS.map((section) => ({
    id: section.id,
    label: section.label,
    href: `#${section.id}`,
  })),
  links: profile.links,
} as const;
