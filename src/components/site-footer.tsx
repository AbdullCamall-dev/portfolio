import { profile } from "@/content/profile";
import { Button } from "@/components/ui/button";
import { CurrentYear } from "@/components/current-year";
import { BuildSection } from "@/components/build-section";

export function SiteFooter() {
  return (
    <footer id="rodape" className="site-footer" tabIndex={-1}>
      <BuildSection skipLabel={profile.buildControls.skipSection} variant="footer">
      <div className="site-container footer-inner">
        <div className="footer-identity">
          <p className="font-display font-bold" data-build={profile.name}>{profile.name}</p>
          <p className="font-mono text-xs text-muted" data-build={profile.footer.location}>{profile.footer.location} · <CurrentYear /></p>
          <p className="footer-motto" lang={profile.footer.motto.lang} data-build={profile.footer.motto.text}>{profile.footer.motto.text}</p>
        </div>
        <ul className="footer-links">
          {profile.contacts.map((contact) => (
            <li key={contact.href}>
              {contact.id === "whatsapp" ? (
                <Button href={contact.href} variant="secondary" data-build={contact.label}>{contact.label}</Button>
              ) : (
                <a href={contact.href} rel="noopener noreferrer" data-build={contact.label}>{contact.label}</a>
              )}
            </li>
          ))}
        </ul>
        <a className="back-to-top" href="#inicio" data-build={profile.ui.backToTop}>
          {profile.ui.backToTop}
          <span aria-hidden="true">↑</span>
        </a>
      </div>
      </BuildSection>
    </footer>
  );
}
