import { existsSync } from "node:fs";
import { join } from "node:path";
import { HeroPortrait } from "@/components/hero-portrait";
import { HeroBuildEffect } from "@/components/hero-build-effect";
import { Button } from "@/components/ui/button";
import { profile } from "@/content/profile";

export function Hero() {
  const { hero, contacts } = profile;
  const whatsapp = contacts.find((contact) => contact.id === "whatsapp");
  const socialLinks = contacts.filter(
    (contact) => contact.id === "github" || contact.id === "email",
  );
  const hasPhoto = existsSync(
    join(process.cwd(), "public", hero.photo.src.slice(1)),
  );

  return (
    <section
      id="inicio"
      className="hero"
      aria-labelledby="page-heading"
      tabIndex={-1}
    >
      <HeroBuildEffect skipLabel={hero.build.skip}>
      <div className="site-container hero-inner">
        <div className="hero-stage">
          <svg
            className="hero-word"
            data-build={hero.build.labels.word}
            data-build-kind="backdrop"
            viewBox="0 0 1200 210"
            aria-hidden="true"
            focusable="false"
          >
            <text x="0" y="170" textLength="1200" lengthAdjust="spacingAndGlyphs">
              {hero.decorativeWord}
            </text>
          </svg>
          <HeroPortrait
            src={hasPhoto ? hero.photo.src : null}
            alt={hero.photo.alt}
            initials={hero.photo.initials}
            fallbackLabel={hero.photo.fallbackLabel}
            buildLabel={hero.build.labels.photo}
          />
        </div>
        <div className="hero-copy">
          <div className="hero-heading">
            <p className="eyebrow" data-build={hero.build.labels.eyebrow}>{hero.label}</p>
            <h1 id="page-heading" tabIndex={-1} data-build={hero.build.labels.title}>{hero.title}</h1>
          </div>
          <div className="hero-intro">
            <p className="hero-description" data-build={hero.build.labels.description} data-build-preserve-color>
              {hero.descriptionParts.map((part, index) => part.tone === "body" ? (
                <span key={index}>{part.text}</span>
              ) : (
                <strong key={index} className={`hero-description--${part.tone}`}>{part.text}</strong>
              ))}
            </p>
            <div className="hero-actions">
              <Button href="#projetos" data-build={hero.build.labels.projects}>
                {hero.projectsAction}
                <span aria-hidden="true">↗</span>
              </Button>
              {whatsapp && (
                <Button href={whatsapp.href} variant="secondary" data-build={whatsapp.label}>
                  {hero.whatsappAction}
                </Button>
              )}
            </div>
            <ul className="hero-links">
              {socialLinks.map((contact) => (
                <li key={contact.id}>
                  <a href={contact.href} rel="noopener noreferrer" data-build={contact.label}>
                    {contact.label}
                    <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      </HeroBuildEffect>
    </section>
  );
}
