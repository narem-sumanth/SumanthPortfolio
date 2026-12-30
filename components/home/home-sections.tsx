import type { Certification, EducationEntry, ExperienceEntry, Profile, Project, Skill } from "@/types";
import { About } from "./about";
import { Contact } from "./contact";
import { Credentials } from "./credentials";
import { Experience } from "./experience";
import { Footer } from "./footer";
import { Hero } from "./hero";
import { IntroProvider } from "./intro-provider";
import { Navbar } from "./navbar";
import { Preloader } from "./preloader";
import { Projects } from "./projects";
import { ScrollProgress } from "./scroll-progress";
import { StackMarquee } from "./stack-marquee";
import { Tracks } from "./tracks";

export function HomeSections({
  profile,
  experience,
  skills,
  projects,
  education,
  certifications,
}: {
  profile: Profile;
  experience: ExperienceEntry[];
  skills: Skill[];
  projects: Project[];
  education: EducationEntry[];
  certifications: Certification[];
}) {
  return (
    <IntroProvider>
      <Preloader name={profile.name} role={profile.role} />
      <ScrollProgress />
      <Navbar name={profile.name} />

      <Hero profile={profile} />
      <StackMarquee skills={skills} />
      <About profile={profile} experience={experience} skills={skills} projects={projects} />
      <Tracks skills={skills} />
      <Experience experience={experience} />
      <Projects projects={projects} />
      <Credentials education={education} certifications={certifications} />
      <Contact profile={profile} />
      <Footer profile={profile} />
    </IntroProvider>
  );
}
