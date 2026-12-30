import type { ExperienceEntry, FaqEntry, Profile, Project } from "@/types";
import { LinkButton } from "@/components/ui";
import { formatMonth, sentences } from "@/lib/format";
import { projectSlug } from "@/lib/windows";
import { AskButton } from "./ask-button";
import { Heading } from "./heading";

function Row({ href, name, detail }: { href: string; name: string; detail: string }) {
  return (
    <li>
      <a
        href={href}
        className="group -mx-3 grid gap-x-6 px-3 py-2 hover:bg-select hover:text-select-ink sm:grid-cols-[12rem_1fr]"
      >
        <span className="font-semibold text-link group-hover:text-select-ink">{name}</span>
        <span>{detail}</span>
      </a>
    </li>
  );
}

export function Readme({
  profile,
  experience,
  projects,
  faq,
}: {
  profile: Profile;
  experience: ExperienceEntry[];
  projects: Project[];
  faq: FaqEntry[];
}) {
  const job = experience.find((entry) => !entry.endDate);
  const product = projects.find((project) => project.role);
  const [lead, ...rest] = sentences(profile.bio);

  return (
    <article>
      <Heading as="h1">{profile.name}</Heading>
      <p className="mt-8 max-w-[68ch] font-bold">{lead}</p>
      <p className="mt-4 max-w-[68ch]">{rest.join(" ")}</p>

      <div className="mt-9 flex flex-wrap gap-x-6 gap-y-5">
        <LinkButton href="#work">Read the work log</LinkButton>
        {profile.resume && (
          <LinkButton href={profile.resume} target="_blank">
            Open my résumé
          </LinkButton>
        )}
        <AskButton question="Why should I hire you?">Why should I hire you?</AskButton>
      </div>

      <h2 className="mt-12 font-semibold text-key">Running now</h2>
      <ul className="mt-2 max-w-[68ch]">
        {job && <Row href="#work" name={job.company} detail={`${job.title}, since ${formatMonth(job.startDate)}`} />}
        {product?.role && (
          <Row href={`#projects/${projectSlug(product.id)}`} name={product.name} detail={product.role} />
        )}
      </ul>

      <h2 className="mt-12 font-semibold text-key">Quick answers</h2>
      <dl className="mt-3 max-w-[68ch] space-y-5">
        {faq.map((entry) => (
          <div key={entry.question}>
            <dt className="font-semibold">{entry.question}</dt>
            <dd className="mt-1 text-dim">{entry.answer}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
