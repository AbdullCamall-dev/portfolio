import { Section } from "@/components/ui/section";
import { profile } from "@/content/profile";

export function JourneySection({ index }: { index: string }) {
  return (
    <Section id="percurso" heading={profile.journey.heading} index={index}>
      <ol className="journey-steps" role="list">
        {profile.journey.steps.map((step, stepIndex) => (
          <li className="journey-step" key={step} data-build={step} data-build-kind="card">
            <span className="journey-step-index" aria-hidden="true">
              {String(stepIndex + 1).padStart(2, "0")}
            </span>
            <h3>{step}</h3>
          </li>
        ))}
      </ol>
    </Section>
  );
}
