import "server-only";
import type { Project } from "@/types";
import { portfolioRepository } from "../repositories/portfolio.repository";
import { githubSource } from "./retrieval/github.source";

/** Hand-written projects, enriched with live GitHub metadata where a matching repo exists. */
export async function getProjectsWithGithubMeta(): Promise<Project[]> {
  const repos = await githubSource.fetchRepos();
  const repoByName = new Map(repos.map((repo) => [repo.name.toLowerCase(), repo]));

  return portfolioRepository.getProjects().map((project) => {
    const repo = repoByName.get(project.github?.split("/").pop()?.toLowerCase() ?? "");
    return repo ? { ...project, githubMeta: repo } : project;
  });
}
