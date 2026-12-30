import { HomeSections } from "@/components/home/home-sections";
import { getProjectsWithGithubMeta, portfolio } from "@/lib/portfolio";

// Everything but the GitHub stars is fixed at build time; refresh those hourly.
export const revalidate = 3600;

export default async function HomePage() {
  return (
    <HomeSections
      profile={portfolio.getProfile()}
      experience={portfolio.getExperience()}
      skills={portfolio.getSkills()}
      projects={await getProjectsWithGithubMeta()}
      education={portfolio.getEducation()}
      certifications={portfolio.getCertifications()}
    />
  );
}
