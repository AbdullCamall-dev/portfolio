import type { ComponentPropsWithoutRef } from "react";
import { BuildSection } from "@/components/build-section";
import { profile, type SectionHeadingContent } from "@/content/profile";

export type SectionProps = Omit<
  ComponentPropsWithoutRef<"section">,
  "id" | "title"
> & {
  id: string;
  heading: SectionHeadingContent;
  index?: string;
  buildEngine?: "agents";
};

export function Section({
  id,
  heading,
  index,
  buildEngine = "agents",
  children,
  className = "",
  ...props
}: SectionProps) {
  return (
    <section
      {...props}
      id={id}
      aria-labelledby={`${id}-heading`}
      tabIndex={-1}
      className={`section ${className}`.trim()}
    >
      <BuildSection skipLabel={profile.buildControls.skipSection} engine={buildEngine}>
      <div className="site-container">
        <header className="section-heading">
          <p className="section-label">
            {index && <span className="section-index" aria-hidden="true">{index} /</span>}
            <span className={`section-label-word--${heading.labelTone}`}>{heading.label}</span>
          </p>
          <h2 id={`${id}-heading`} data-build={heading.label}>
            <span className="section-title-line">{heading.lines[0]}</span>{" "}
            <span className="section-title-line section-title-line--accent">{heading.lines[1]}</span>
          </h2>
        </header>
        <div className="section-content">{children}</div>
      </div>
      </BuildSection>
    </section>
  );
}
