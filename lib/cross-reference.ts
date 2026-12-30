import type { ExperienceEntry, Project, Skill } from "@/types";
import { projectSlug } from "./windows";

export interface Usage {
  label: string;
  hash: string;
}

/** "AWS ECS Fargate" and "ECS Fargate" are one thing, as are "MCP" and "MCP Servers". */
function normalize(name: string): string {
  return name
    .toLowerCase()
    .replace(/^(aws|amazon) /, "")
    .replace(/ servers$/, "");
}

function uses(technologies: string[], skill: string): boolean {
  if (skill === "AWS") return technologies.some((tech) => /^(aws|amazon) /i.test(tech));
  return technologies.some((tech) => normalize(tech) === normalize(skill));
}

/** Every job and project whose listed technologies include the skill. */
export function findUsages(skill: Skill, experience: ExperienceEntry[], projects: Project[]): Usage[] {
  return [
    ...experience.filter((e) => uses(e.technologies, skill.name)).map((e) => ({ label: e.company, hash: "#work" })),
    ...projects
      .filter((p) => uses(p.technologies, skill.name))
      .map((p) => ({ label: shortName(p.name), hash: `#projects/${projectSlug(p.id)}` })),
  ];
}

/** Drops a trailing "(...)" so a name fits a list row. */
export function shortName(name: string): string {
  return name.replace(/\s*\(.*\)$/, "");
}
