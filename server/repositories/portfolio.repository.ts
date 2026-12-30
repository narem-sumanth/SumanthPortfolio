import "server-only";
import type { Certification, EducationEntry, ExperienceEntry, Profile, Project, Skill } from "@/types";
import certifications from "@/data/certifications/certifications.json";
import education from "@/data/education/education.json";
import experience from "@/data/experience/experience.json";
import profile from "@/data/profile/profile.json";
import projects from "@/data/projects/projects.json";
import skills from "@/data/skills/skills.json";

/**
 * The only place that reads `data/`. The files are imported, not read from
 * disk, so they are bundled with the server build and can't go missing at
 * runtime on a serverless host.
 */
export const portfolioRepository = {
  getProfile: (): Profile => profile,
  getExperience: (): ExperienceEntry[] => experience,
  getProjects: (): Project[] => projects,
  getSkills: () => skills as Skill[],
  getEducation: (): EducationEntry[] => education,
  getCertifications: (): Certification[] => certifications,
};
