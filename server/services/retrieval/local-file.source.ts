import "server-only";
import type { ExperienceEntry, Project, Skill } from "@/types";
import { portfolioRepository } from "../../repositories/portfolio.repository";
import type { RetrievedDocument, SourceConnector } from "./types";

export function experienceDocument(exp: ExperienceEntry): RetrievedDocument {
  return {
    id: `experience-${exp.id}`,
    sourceKind: "portfolio",
    title: `${exp.title} at ${exp.company}`,
    // Dates line is load-bearing: the system prompt's tense check (rule
    // 1a) depends on it to tell a current role from a past one.
    content: [
      exp.summary,
      `Highlights: ${exp.highlights.join("; ")}`,
      `Technologies: ${exp.technologies.join(", ")}`,
      `Dates: ${exp.startDate} – ${exp.endDate ?? "present"}`,
    ].join("\n"),
  };
}

export function projectDocument(project: Project): RetrievedDocument {
  return {
    id: `project-${project.id}`,
    sourceKind: "portfolio",
    title: project.name,
    content: [
      project.description,
      project.role && `Role: ${project.role}`,
      project.highlights && `Highlights: ${project.highlights.join("; ")}`,
      `Technologies: ${project.technologies.join(", ")}`,
      `Topics: ${project.topics.join(", ")}`,
      project.live && `Live: ${project.live}`,
      project.github && `GitHub: ${project.github}`,
    ]
      .filter(Boolean)
      .join("\n"),
    url: project.live ?? project.github,
  };
}

export function skillsDocument(skills: Skill[]): RetrievedDocument {
  return {
    id: "skills",
    sourceKind: "portfolio",
    title: "Skills",
    content: skills.map((s) => `${s.name} (${s.category}, ${s.proficiency ?? "n/a"})`).join(", "),
  };
}

/** The highest-priority source: hand-authored portfolio data in this repo. */
export class LocalFileSource implements SourceConnector {
  name = "portfolio";

  async fetchDocuments(): Promise<RetrievedDocument[]> {
    const profile = portfolioRepository.getProfile();
    return [
      {
        id: "profile",
        sourceKind: "portfolio",
        title: `${profile.name}'s Profile`,
        content: `${profile.role}\n${profile.tagline}\n\n${profile.bio}`,
      },
      ...portfolioRepository.getExperience().map(experienceDocument),
      ...portfolioRepository.getProjects().map(projectDocument),
      skillsDocument(portfolioRepository.getSkills()),
      // One document each, titled with the word visitors actually ask with.
      {
        id: "education",
        sourceKind: "portfolio",
        title: "Education",
        content: portfolioRepository
          .getEducation()
          .map((edu) =>
            [
              `${edu.credential} at ${edu.institution}`,
              edu.location,
              edu.gpa && `GPA ${edu.gpa}`,
              `${edu.startDate} – ${edu.endDate ?? "present"}`,
            ]
              .filter(Boolean)
              .join(", "),
          )
          .join("\n"),
      },
      {
        id: "certifications",
        sourceKind: "portfolio",
        title: "Certifications",
        content: portfolioRepository
          .getCertifications()
          .map((cert) => `${cert.name}, ${cert.issuer}${cert.platform ? ` (${cert.platform})` : ""}, ${cert.date}`)
          .join("\n"),
      },
    ];
  }
}

export const localFileSource = new LocalFileSource();
