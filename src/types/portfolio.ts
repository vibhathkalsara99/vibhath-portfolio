export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  tags: string[];
  liveUrl?: string;
  repoUrl?: string;
  image?: string;
  featured?: boolean;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  organization: string;
  summary: string;
  highlights?: string[];
}

export interface SkillGroup {
  id: string;
  label: string;
  items: string[];
}

