/**
 * Domain types describing Sumanth's portfolio content. These mirror the
 * shape of the JSON files under `data/*`.
 */

export type SourceKind = "portfolio" | "github" | "web" | "resume";

export interface SourceReference {
  id: string;
  kind: SourceKind;
  label: string;
  url?: string;
}

export interface SocialLink {
  label: string;
  url: string;
  icon?: string;
}

export interface Profile {
  name: string;
  role: string;
  tagline: string;
  bio: string;
  availability?: string;
  /** Search result title (under 60 characters) and description (under 155). */
  seo: { title: string; description: string };
  /** Path of the résumé PDF under public/. */
  resume?: string;
  socials: SocialLink[];
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface ExperienceEntry {
  id: string;
  company: string;
  title: string;
  startDate: string;
  endDate?: string;
  location?: string;
  summary: string;
  highlights: string[];
  technologies: string[];
}

export interface EducationEntry {
  id: string;
  institution: string;
  credential: string;
  startDate: string;
  endDate?: string;
  location?: string;
  gpa?: string;
}

export type SkillCategory =
  | "language"
  | "frontend"
  | "backend"
  | "devops"
  | "cloud"
  | "reliability"
  | "ai"
  | "database"
  | "tool";

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  relatedTo?: string[];
  proficiency?: "learning" | "familiar" | "proficient" | "expert";
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  /** Where the course was taken, when that isn't the issuer. */
  platform?: string;
  date: string;
}

export interface ProjectScreenshot {
  /** Path under public/. */
  src: string;
  width: number;
  height: number;
  /** Describes the picture; also printed under it. */
  caption: string;
}

export interface ProjectArchitecture {
  /** Top to bottom. Parts in one layer sit side by side. */
  layers: { name: string; note: string }[][];
  caption?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  /** Sumanth's role on the project, when it's worth stating. */
  role?: string;
  highlights?: string[];
  technologies: string[];
  topics: string[];
  screenshots?: ProjectScreenshot[];
  architecture?: ProjectArchitecture;
  github?: string;
  live?: string;
  featured?: boolean;
  /** Populated at retrieval time from the GitHub connector; absent for manual-only entries. */
  githubMeta?: GithubRepoMeta;
}

export interface GithubRepoMeta {
  name: string;
  fullName: string;
  description: string | null;
  url: string;
  homepage: string | null;
  stars: number;
  forks: number;
  language: string | null;
  topics: string[];
  updatedAt: string;
  archived: boolean;
  defaultBranch: string;
}
