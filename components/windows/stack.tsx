import type { ExperienceEntry, Project, Skill, SkillCategory } from "@/types";
import { findUsages } from "@/lib/cross-reference";
import { Heading } from "./heading";

const CATEGORIES: { id: SkillCategory; label: string }[] = [
  { id: "language", label: "Languages" },
  { id: "backend", label: "Backend" },
  { id: "ai", label: "AI" },
  { id: "cloud", label: "Cloud" },
  { id: "devops", label: "Delivery and infrastructure" },
  { id: "reliability", label: "Reliability" },
  { id: "database", label: "Databases" },
  { id: "frontend", label: "Frontend" },
  { id: "tool", label: "Tools" },
];

/** A cross-reference listing: each skill, then the jobs and projects that used it. */
export function Stack({
  skills,
  experience,
  projects,
}: {
  skills: Skill[];
  experience: ExperienceEntry[];
  projects: Project[];
}) {
  return (
    <article>
      <Heading>Stack</Heading>
      <p className="mt-5 max-w-[60ch]">The tools I work with, and the jobs and projects where I used them.</p>
      <div className="mt-10 gap-x-14 2xl:columns-2">
        {CATEGORIES.map((category) => {
          const rows = skills
            .filter((skill) => skill.category === category.id)
            .map((skill) => ({ skill, usages: findUsages(skill, experience, projects) }));
          const used = rows.filter((row) => row.usages.length > 0);
          const others = rows.filter((row) => row.usages.length === 0).map((row) => row.skill.name);
          if (rows.length === 0) return null;
          return (
            <section key={category.id} className="mb-9 max-w-[76ch] break-inside-avoid">
              <h3 className="font-semibold text-key">{category.label}</h3>
              <dl className="mt-2">
                {used.map(({ skill, usages }) => (
                  <div key={skill.id} className="flex items-baseline gap-2 py-0.5">
                    <dt className="shrink-0">{skill.name}</dt>
                    <span className="min-w-4 flex-1 border-b-2 border-dotted border-dim/40" aria-hidden="true" />
                    <dd className="max-w-[70%] text-right">
                      {usages.map((usage, index) => (
                        <span key={usage.label}>
                          {index > 0 && ", "}
                          <a href={usage.hash} className="text-link underline-offset-4 hover:underline">
                            {usage.label}
                          </a>
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
              {others.length > 0 && (
                <p className="py-0.5 text-dim">
                  {used.length > 0 && "Also "}
                  {others.join(", ")}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </article>
  );
}
