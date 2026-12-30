import type { ExperienceEntry } from "@/types";
import { formatMonth } from "@/lib/format";
import { Heading } from "./heading";

export function Work({ experience }: { experience: ExperienceEntry[] }) {
  return (
    <article>
      <Heading>Work log</Heading>
      <ol className="mt-10 space-y-16">
        {experience.map((entry) => (
          <li key={entry.id} className="grid gap-x-8 gap-y-3 xl:grid-cols-[9rem_minmax(0,1fr)]">
            <p className="text-dim xl:pt-1">
              {formatMonth(entry.startDate)} <span className="xl:block">to {entry.endDate ? formatMonth(entry.endDate) : "now"}</span>
            </p>
            <div className="max-w-[72ch]">
              <h3 className="text-xl font-semibold leading-snug text-key">{entry.company}</h3>
              <p className="font-semibold">{entry.title}</p>
              <p className="mt-3">{entry.summary}</p>
              <ul className="tree mt-4">
                {entry.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-dim">{entry.technologies.join(", ")}</p>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}
