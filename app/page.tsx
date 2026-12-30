import { Contact } from "@/components/windows/contact";
import { Education } from "@/components/windows/education";
import { Projects } from "@/components/windows/projects";
import { Readme } from "@/components/windows/readme";
import { Stack } from "@/components/windows/stack";
import { Work } from "@/components/windows/work";
import { Workspace } from "@/components/workspace/workspace";
import { getProjectsWithGithubMeta, portfolio } from "@/lib/portfolio";
import { getStructuredData } from "@/lib/structured-data";
import { toSource } from "@/lib/source";
import { WINDOWS, projectSlug } from "@/lib/windows";

// Everything but the GitHub stars is fixed at build time; refresh those hourly.
export const revalidate = 3600;

export default async function HomePage() {
  const profile = portfolio.getProfile();
  const experience = portfolio.getExperience();
  const skills = portfolio.getSkills();
  const projects = await getProjectsWithGithubMeta();
  const education = portfolio.getEducation();
  const certifications = portfolio.getCertifications();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getStructuredData()).replace(/</g, "\\u003c") }}
      />
      <Workspace
        name={profile.name}
        socials={profile.socials}
        resume={profile.resume}
        sources={[
          toSource("readme", "profile.json", profile),
          toSource("work", "experience.json", experience),
          toSource("projects", "projects.json", portfolio.getProjects()),
          toSource("stack", "skills.json", skills),
          toSource("education", "education.json", { education, certifications }),
        ]}
        openables={[
          ...WINDOWS.map(({ id }) => ({ name: id, hash: `#${id}` })),
          ...projects.map(({ id }) => ({ name: projectSlug(id), hash: `#projects/${projectSlug(id)}` })),
        ]}
        documents={{
          readme: <Readme profile={profile} experience={experience} projects={projects} faq={portfolio.getFaq()} />,
          work: <Work experience={experience} />,
          projects: <Projects projects={projects} />,
          stack: <Stack skills={skills} experience={experience} projects={projects} />,
          education: <Education education={education} certifications={certifications} />,
          contact: <Contact profile={profile} />,
        }}
      />
    </>
  );
}
