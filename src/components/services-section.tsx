import { Section } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { profile } from "@/content/profile";

export function ServicesSection({ index }: { index: string }) {
  const { servicesSection } = profile;

  return (
    <Section id="servicos" heading={servicesSection.heading} index={index}>
      <div className="services-layout">
        <div
          role="group"
          aria-labelledby="services-heading"
          data-build={servicesSection.servicesHeading}
          data-build-kind="card"
        >
          <h3 id="services-heading" className="content-heading">
            {servicesSection.servicesHeading}
          </h3>
          <ul className="services-list" role="list">
            {servicesSection.services.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>
        </div>
        <div className="stack" role="group" aria-labelledby="tools-heading">
          <h3 id="tools-heading" className="content-heading" data-build={servicesSection.toolsHeading}>
            {servicesSection.toolsHeading}
          </h3>
          <div className="stack-groups">
            {servicesSection.skillGroups.map((category) => (
              <div className="stack-group" key={category.name} data-build={category.name} data-build-kind="card">
                <h4>{category.name}</h4>
                <ul className="stack-items" role="list">
                  {category.items.map((item) => (
                    <li key={item}><Tag tone="neutral">{item}</Tag></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
