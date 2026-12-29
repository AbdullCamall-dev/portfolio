import { Section } from "@/components/ui/section";
import { profile } from "@/content/profile";

export function AboutSection({ index }: { index: string }) {
  return (
    <Section id="sobre" heading={profile.about.heading} index={index}>
      <p
        className="about-description"
        data-build={profile.navigation.find((item) => item.id === "sobre")?.label}
      >
        {profile.about.description}
      </p>
      <dl className="about-highlights">
        {profile.about.highlights.map((highlight) => (
          <div key={highlight.title} className="about-highlight" data-build={highlight.title} data-build-kind="card">
            <dt>{highlight.title}</dt>
            <dd>{highlight.description}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
