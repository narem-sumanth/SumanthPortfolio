import "server-only";
import { portfolio } from "./portfolio";
import { SITE_URL } from "./site-url";

/** schema.org description of the site, its owner and their projects, built from data/. */
export function getStructuredData() {
  const profile = portfolio.getProfile();
  const job = portfolio.getExperience().find((entry) => !entry.endDate);
  const personId = `${SITE_URL}/#person`;
  const siteId = `${SITE_URL}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": siteId,
        url: `${SITE_URL}/`,
        name: profile.name,
        inLanguage: "en",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        url: `${SITE_URL}/`,
        name: profile.seo.title,
        description: profile.seo.description,
        isPartOf: { "@id": siteId },
        mainEntity: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: profile.name,
        url: `${SITE_URL}/`,
        jobTitle: profile.role,
        description: profile.bio,
        sameAs: profile.socials.filter((s) => s.url.startsWith("http")).map((s) => s.url),
        ...(job && { worksFor: { "@type": "Organization", name: job.company } }),
        alumniOf: portfolio.getEducation().map((entry) => ({ "@type": "EducationalOrganization", name: entry.institution })),
        hasCredential: portfolio.getCertifications().map((cert) => ({
          "@type": "EducationalOccupationalCredential",
          name: cert.name,
          credentialCategory: "certificate",
          recognizedBy: { "@type": "Organization", name: cert.issuer },
        })),
        knowsAbout: portfolio.getSkills().map((skill) => skill.name),
      },
      ...portfolio.getProjects().map((project) => ({
        "@type": project.live ? "WebApplication" : "SoftwareSourceCode",
        name: project.name,
        description: project.description,
        creator: { "@id": personId },
        keywords: project.technologies.join(", "),
        ...(project.live
          ? { url: project.live, applicationCategory: "BusinessApplication", operatingSystem: "Web" }
          : { codeRepository: project.github }),
        ...(project.screenshots && { screenshot: project.screenshots.map((shot) => `${SITE_URL}${shot.src}`) }),
      })),
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        isPartOf: { "@id": siteId },
        about: { "@id": personId },
        mainEntity: portfolio.getFaq().map((entry) => ({
          "@type": "Question",
          name: entry.question,
          acceptedAnswer: { "@type": "Answer", text: entry.answer },
        })),
      },
    ],
  };
}
