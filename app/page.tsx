import { HomeSections } from "@/features/home";
import { getProjectsWithGithubMeta, portfolioRepository } from "@/server";

// Everything but the GitHub stars is fixed at build time; refresh those hourly.
export const revalidate = 3600;

export default async function HomePage() {
  return (
    <HomeSections
      profile={portfolioRepository.getProfile()}
      experience={portfolioRepository.getExperience()}
      skills={portfolioRepository.getSkills()}
      projects={await getProjectsWithGithubMeta()}
      education={portfolioRepository.getEducation()}
      certifications={portfolioRepository.getCertifications()}
    />
  );
}
