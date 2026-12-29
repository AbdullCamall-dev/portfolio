import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { profile } from "@/content/profile";

export function EducationSection({ index }: { index: string }) {
  const { educationSection, certificationsAndTraining } = profile;

  return (
    <Section id="formacao" heading={educationSection.heading} index={index}>
      <div className="education-layout">
        <Card className="degree-card" data-build={educationSection.degree.name} data-build-kind="card">
          <Tag>{educationSection.degree.period}</Tag>
          <h3>{educationSection.degree.name}</h3>
          <p>{educationSection.degree.status}</p>
        </Card>
        <div role="group" aria-labelledby="certifications-heading">
          <h3
            id="certifications-heading"
            className="content-heading"
            data-build={educationSection.certificationsHeading}
          >
            {educationSection.certificationsHeading}
          </h3>
          <ul className="certifications-grid" role="list">
            {certificationsAndTraining.map((name) => (
              <li key={name}>
                <Card className="certification-card" data-build={name} data-build-kind="card">
                  <p>{name}</p>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div
        className="specialties"
        role="group"
        aria-labelledby="specialties-heading"
        data-build={educationSection.specialtiesHeading}
        data-build-kind="card"
      >
        <h3 id="specialties-heading" className="content-heading">
          {educationSection.specialtiesHeading}
        </h3>
        <ul className="stack-items" role="list">
          {educationSection.specialties.map((specialty) => (
            <li key={specialty}><Tag tone="neutral">{specialty}</Tag></li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
