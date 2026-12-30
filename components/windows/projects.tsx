"use client";

import Image from "next/image";
import type { Project } from "@/types";
import { LinkButton } from "@/components/ui";
import { useWorkspace } from "@/components/workspace/workspace-context";
import { track } from "@/lib/analytics";
import { shortName } from "@/lib/cross-reference";
import { cn } from "@/lib/utils";
import { projectSlug } from "@/lib/windows";
import { Architecture } from "./architecture";
import { Heading } from "./heading";

function Detail({ project }: { project: Project }) {
  const stars = project.githubMeta?.stars ?? 0;
  const external = { target: "_blank", rel: "noreferrer noopener" };
  return (
    <>
      <h3 className="text-2xl font-semibold leading-tight text-key">{project.name}</h3>
      {project.role && <p className="mt-1 font-semibold">{project.role}</p>}
      <p className="mt-4 max-w-[68ch]">{project.description}</p>
      {project.screenshots && (
        <ul className="mt-7 grid gap-6 sm:grid-cols-2">
          {project.screenshots.map((shot, index) => (
            <li key={shot.src} className={cn(index === 0 && "sm:col-span-2")}>
              <a href={shot.src} {...external} className="group block">
                {/* Already sized and compressed WebP, so there is nothing for the optimizer to do. */}
                <Image
                  src={shot.src}
                  width={shot.width}
                  height={shot.height}
                  alt=""
                  unoptimized
                  className="h-auto w-full border-2 border-frame shadow-key"
                />
                <span className="mt-3 block text-sm group-hover:underline group-hover:underline-offset-4">{shot.caption}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {project.highlights && (
        <ul className="tree mt-7 max-w-[72ch]">
          {project.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      )}
      {project.architecture && (
        <section className="mt-10">
          <h4 className="mb-4 font-semibold text-key">How it&rsquo;s built</h4>
          <Architecture architecture={project.architecture} />
        </section>
      )}
      <p className="mt-8 text-sm text-dim">{project.technologies.join(", ")}</p>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-5">
        {project.live && (
          <LinkButton href={project.live} {...external} onClick={() => track("live_demo_clicked", { project: project.id })}>
            Open live site
          </LinkButton>
        )}
        {project.github && (
          <LinkButton href={project.github} {...external} onClick={() => track("github_clicked", { project: project.id })}>
            Read the source
          </LinkButton>
        )}
        {stars > 0 && (
          <span>
            {stars} {stars === 1 ? "star" : "stars"} on GitHub
          </span>
        )}
      </div>
    </>
  );
}

/** A file-open dialog: pick on the left, read on the right. The choice lives in the URL. */
export function Projects({ projects }: { projects: Project[] }) {
  const { project: slug } = useWorkspace();
  const selected = projects.find((project) => projectSlug(project.id) === slug) ?? projects[0];

  return (
    <article>
      <Heading>Projects</Heading>
      <div className="mt-8 grid gap-x-10 gap-y-8 xl:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label="Projects" className="self-start bg-well p-1.5">
          {projects.map((project) => {
            const active = project === selected;
            return (
              <a
                key={project.id}
                href={`#projects/${projectSlug(project.id)}`}
                aria-current={active ? "true" : undefined}
                className={cn("block px-3 py-2", active ? "bg-select text-select-ink" : "text-ink hover:text-key")}
              >
                {shortName(project.name)}
              </a>
            );
          })}
        </nav>
        <div className="min-w-0">
          {projects.map((project) => (
            <div key={project.id} className={cn("project-detail", project === selected ? "block" : "hidden")}>
              <Detail project={project} />
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
