import "server-only";
import { formatMonth } from "./format";
import { portfolio } from "./portfolio";
import { SITE_URL } from "./site-url";

/** The whole portfolio as plain Markdown, for AI assistants that read /llms.txt. */
export function getLlmsText(): string {
  const profile = portfolio.getProfile();
  return [
    `# ${profile.name}`,
    `> ${profile.seo.description}`,
    profile.bio,
    "## Links",
    [
      `- Website: ${SITE_URL}/`,
      ...(profile.resume ? [`- Résumé (PDF): ${SITE_URL}${profile.resume}`] : []),
      ...profile.socials.map((s) => `- ${s.label}: ${s.url.replace("mailto:", "")}`),
    ].join("\n"),
    "## Experience",
    ...portfolio.getExperience().map((entry) =>
      [
        `### ${entry.title}, ${entry.company} (${formatMonth(entry.startDate)} to ${entry.endDate ? formatMonth(entry.endDate) : "now"})`,
        entry.summary,
        entry.highlights.map((h) => `- ${h}`).join("\n"),
      ].join("\n\n"),
    ),
    "## Projects",
    ...portfolio.getProjects().map((project) =>
      [
        `### ${project.name}`,
        project.description,
        [
          `- Built with: ${project.technologies.join(", ")}`,
          ...(project.live ? [`- Live: ${project.live}`] : []),
          ...(project.github ? [`- Source: ${project.github}`] : []),
        ].join("\n"),
      ].join("\n\n"),
    ),
    "## Skills",
    portfolio.getSkills().map((s) => s.name).join(", "),
    "## Education",
    portfolio.getEducation().map((e) => `- ${e.credential}, ${e.institution}`).join("\n"),
    "## Questions and answers",
    ...portfolio.getFaq().map((entry) => `### ${entry.question}\n\n${entry.answer}`),
  ].join("\n\n") + "\n";
}
