import { ProjectCard } from "@/components/project-card";
import { Section } from "@/components/ui/section";
import { profile } from "@/content/profile";

export function ProjectsSection({ index }: { index: string }) {
  return (
    <Section id="projetos" heading={profile.projectsSection.heading} index={index} buildEngine="agents">
      <div className="projects-grid">
        {profile.projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            labels={profile.projectsSection.labels}
          />
        ))}
      </div>
    </Section>
  );
}
