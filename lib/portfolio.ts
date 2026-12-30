import "server-only";
import type { Certification, EducationEntry, ExperienceEntry, Profile, Project, Skill } from "@/types";
import certifications from "@/data/certifications.json";
import education from "@/data/education.json";
import experience from "@/data/experience.json";
import profile from "@/data/profile.json";
import projects from "@/data/projects.json";
import skills from "@/data/skills.json";
import { githubSource } from "@/lib/retrieval/github";

/**
 * The only place that reads `data/`. The files are imported, not read from
 * disk, so they are bundled with the server build and can't go missing at
 * runtime on a serverless host.
 */
export const portfolio = {
  getProfile: (): Profile => profile,
  getExperience: (): ExperienceEntry[] => experience,
  getProjects: (): Project[] => projects,
  getSkills: () => skills as Skill[],
  getEducation: (): EducationEntry[] => education,
  getCertifications: (): Certification[] => certifications,
};

/** Hand-written projects, enriched with live GitHub metadata where a matching repo exists. */
export async function getProjectsWithGithubMeta(): Promise<Project[]> {
  const repos = await githubSource.fetchRepos();
  const repoByName = new Map(repos.map((repo) => [repo.name.toLowerCase(), repo]));

  return portfolio.getProjects().map((project) => {
    const repo = repoByName.get(project.github?.split("/").pop()?.toLowerCase() ?? "");
    return repo ? { ...project, githubMeta: repo } : project;
  });
}
