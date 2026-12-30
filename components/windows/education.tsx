import type { Certification, EducationEntry } from "@/types";
import { formatMonth } from "@/lib/format";
import { Heading } from "./heading";

function Entry({ when, title, children }: { when: string; title: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-x-8 py-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
      <span className="text-dim">{when}</span>
      <div>
        <h4 className="font-semibold">{title}</h4>
        <p>{children}</p>
      </div>
    </li>
  );
}

export function Education({ education, certifications }: { education: EducationEntry[]; certifications: Certification[] }) {
  return (
    <article className="max-w-[76ch]">
      <Heading>Education</Heading>
      <ul className="mt-7">
        {education.map((entry) => (
          <Entry key={entry.id} when={formatMonth(entry.endDate ?? entry.startDate)} title={entry.credential}>
            {entry.institution}
            {entry.location && `, ${entry.location}`}
            {entry.gpa && <span className="block text-dim">GPA {entry.gpa}</span>}
          </Entry>
        ))}
      </ul>

      <h3 className="mt-10 text-xl font-semibold text-key">Certificates</h3>
      <ul className="mt-2">
        {certifications.map((cert) => (
          <Entry key={cert.id} when={formatMonth(cert.date)} title={cert.name}>
            {cert.issuer}
            {cert.platform && ` on ${cert.platform}`}
          </Entry>
        ))}
      </ul>
    </article>
  );
}
