import { Hero } from "@/components/hero";
import { AboutSection } from "@/components/about-section";
import { EducationSection } from "@/components/education-section";
import { JourneySection } from "@/components/journey-section";
import { ProjectsSection } from "@/components/projects-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ContactSection } from "@/components/contact-section";
import { ServicesSection } from "@/components/services-section";
import { profile } from "@/content/profile";
import { BuildExperience } from "@/components/build-experience";

export default function Home() {
  return (
    <>
      <BuildExperience labels={profile.buildControls} intro={profile.intro} introWord={profile.hero.decorativeWord}>
      <a className="skip-link" href="#conteudo">
        {profile.ui.skipToContent}
      </a>
      <SiteHeader name={profile.name} navigation={profile.navigation} labels={profile.ui} />
      <main id="conteudo" tabIndex={-1}>
        <Hero />
        {profile.navigation.map((item, index) => {
          const sectionIndex = String(index + 1).padStart(2, "0");

          if (item.id === "projetos") {
            return <ProjectsSection key={item.id} index={sectionIndex} />;
          }

          if (item.id === "sobre") {
            return <AboutSection key={item.id} index={sectionIndex} />;
          }

          if (item.id === "formacao") {
            return <EducationSection key={item.id} index={sectionIndex} />;
          }

          if (item.id === "servicos") {
            return <ServicesSection key={item.id} index={sectionIndex} />;
          }

          if (item.id === "percurso") {
            return <JourneySection key={item.id} index={sectionIndex} />;
          }

          return <ContactSection key={item.id} index={sectionIndex} />;
        })}
      </main>
      <SiteFooter />
      </BuildExperience>
    </>
  );
}
