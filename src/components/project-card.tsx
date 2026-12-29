import { ProjectMedia } from "@/components/project-media";
import { Card } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import type { Profile, Project } from "@/content/profile";

type ProjectLabels = Profile["projectsSection"]["labels"];

function ProjectDetails({
  project,
  labels,
}: {
  project: Project;
  labels: ProjectLabels;
}) {
  return (
    <>
      <dl className="project-details">
        <div>
          <dt>{labels.context}</dt>
          <dd>{project.description}</dd>
        </div>
        {project.role && (
          <div>
            <dt>{labels.role}</dt>
            <dd>{project.role}</dd>
          </div>
        )}
        {project.tags.length > 0 && (
          <div>
            <dt>{labels.tags}</dt>
            <dd>
              <ul className="project-tags" role="list">
                {project.tags.map((tag) => (
                  <li key={tag}>
                    <Tag>{tag}</Tag>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        {project.kind === "product" && (
          <div className="project-highlight">
            <dt>{labels.highlight}</dt>
            <dd>{project.highlight}</dd>
          </div>
        )}
      </dl>
      {project.kind === "product" && (project.repositoryUrl || project.liveUrl) && (
        <ul className="project-links">
          {project.repositoryUrl && (
            <li><a href={project.repositoryUrl} rel="noopener noreferrer">{labels.repository}</a></li>
          )}
          {project.liveUrl && (
            <li><a href={project.liveUrl} rel="noopener noreferrer">{labels.demo}</a></li>
          )}
        </ul>
      )}
    </>
  );
}

export function ProjectCard({
  project,
  labels,
}: {
  project: Project;
  labels: ProjectLabels;
}) {
  const featured = project.kind === "product" && project.featured;

  return (
    <article
      className={`project-entry${featured ? " project-entry--featured" : ""}`}
      aria-labelledby={`${project.id}-title`}
      data-project-id={project.id}
      data-build={project.title}
      data-build-kind="card"
    >
      <Card className={`project-card${featured ? " project-card--featured" : ""}`}>
        <ProjectMedia image={project.image} caption={labels.visualConcept} formats={{ web: labels.webFormat, mobile: labels.mobileFormat }} />
        <div className="project-card-body">
          {featured && <Tag>{labels.featured}</Tag>}
          <h3 id={`${project.id}-title`}>{project.title}</h3>
          <ProjectDetails project={project} labels={labels} />
        </div>
      </Card>
    </article>
  );
}
