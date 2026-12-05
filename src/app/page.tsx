import {
  AchievementsSection,
  BeyondCodeSection,
  CertificationsSection,
  ContactSection,
  EducationSection,
  HeroSection,
  ProjectsSection,
  SkillsSection,
  StatsStrip,
} from "@/components/sections";

export default function HomePage() {
  return (
    <div className="space-y-20 sm:space-y-28">
      <section id="home" className="scroll-mt-24">
        <HeroSection />
        <StatsStrip />
      </section>

      <section id="education" className="scroll-mt-24">
        <EducationSection />
      </section>

      <section id="skills" className="scroll-mt-24">
        <SkillsSection />
      </section>

      <section id="projects" className="scroll-mt-24">
        <ProjectsSection />
      </section>

      <section id="achievements" className="scroll-mt-24">
        <AchievementsSection />
      </section>

      <section id="certifications" className="scroll-mt-24">
        <CertificationsSection />
      </section>

      <section id="beyond" className="scroll-mt-24">
        <BeyondCodeSection />
      </section>

      <section id="contact" className="scroll-mt-24">
        <ContactSection />
      </section>
    </div>
  );
}
