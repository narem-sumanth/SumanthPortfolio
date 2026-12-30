import type { Certification, EducationEntry } from "@/types";
import { formatDateRange, formatMonth } from "../lib/format";
import { CONTAINER, DISPLAY_FACE, SECTION_SPACE, TEXT_BODY, TEXT_HEADING, TEXT_LEAD } from "../lib/type-scale";
import { Reveal } from "./reveal";
import { SplitWords } from "./split-words";

interface Row {
  id: string;
  title: string;
  detail: string;
  date: string;
  note?: string;
}

function CredentialList({ heading, rows }: { heading: string; rows: Row[] }) {
  if (rows.length === 0) return null;

  return (
    <div>
      <h3 className={`${TEXT_LEAD} font-bold`}>{heading}</h3>
      <ul className="mt-6 flex flex-col gap-3">
        {rows.map((row, i) => (
          <Reveal key={row.id} as="li" delay={i * 0.08} className={`rounded-3xl bg-elevated p-6 md:p-8 ${TEXT_BODY}`}>
            <p className="font-semibold">{row.title}</p>
            <p className="mt-1">{row.detail}</p>
            <p className="mt-3 flex flex-wrap gap-x-6 tabular-nums text-foreground-muted">
              <span>{row.date}</span>
              {row.note && <span>{row.note}</span>}
            </p>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

export function Credentials({
  education,
  certifications,
}: {
  education: EducationEntry[];
  certifications: Certification[];
}) {
  if (education.length === 0 && certifications.length === 0) return null;

  return (
    <section id="education" className={`w-full bg-base text-foreground ${SECTION_SPACE}`}>
      <div className={CONTAINER}>
        <SplitWords lines={["Still studying."]} className={`${DISPLAY_FACE} ${TEXT_HEADING}`} />

        <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-14 lg:grid-cols-2">
          <CredentialList
            heading="Certifications"
            rows={certifications.map((cert) => ({
              id: cert.id,
              title: cert.name,
              detail: cert.platform ? `${cert.issuer} (${cert.platform})` : cert.issuer,
              date: formatMonth(cert.date),
            }))}
          />
          <CredentialList
            heading="Education"
            rows={education.map((entry) => ({
              id: entry.id,
              title: entry.credential,
              detail: [entry.institution, entry.location].filter(Boolean).join(", "),
              date: formatDateRange(entry.startDate, entry.endDate),
              note: entry.gpa && `GPA ${entry.gpa}`,
            }))}
          />
        </div>
      </div>
    </section>
  );
}
