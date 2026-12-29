"use client";

import { useEffect, useRef, useState } from "react";
import type { NavigationItem, Profile } from "@/content/profile";
import { Button } from "@/components/ui/button";
import { BuildSection } from "@/components/build-section";

type SiteHeaderProps = {
  name: string;
  navigation: readonly NavigationItem[];
  labels: Pick<
    Profile["ui"],
    "navigationLabel" | "menuLabel" | "openMenu" | "closeMenu" | "backToTop" | "brandMark" | "logoLabel"
  >;
};

export function SiteHeader({ name, navigation, labels }: SiteHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setIsOpen(false);
    };

    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
    };
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [isOpen]);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="site-container header-inner">
        <BuildSection skipLabel={labels.logoLabel} variant="header">
        <a
          href="#inicio"
          className="brand"
          aria-label={`${name} — ${labels.backToTop}`}
          onClick={() => setIsOpen(false)}
        >
          <span className="brand-content" data-build={labels.logoLabel} data-build-include-decorative>
          <span className="brand-mark" aria-hidden="true">{labels.brandMark}</span>
          <span>{name}</span>
          </span>
        </a>
        </BuildSection>

        <Button
          ref={toggleRef}
          variant="secondary"
          className="menu-toggle"
          aria-controls="main-navigation"
          aria-expanded={isOpen}
          aria-label={isOpen ? labels.closeMenu : labels.openMenu}
          onClick={() => setIsOpen((open) => !open)}
        >
          {labels.menuLabel}
          <span className="menu-icon" data-open={isOpen} aria-hidden="true">
            <span />
            <span />
          </span>
        </Button>

        <nav
          id="main-navigation"
          aria-label={labels.navigationLabel}
          className="main-navigation"
          data-open={isOpen}
        >
          <ul>
            {navigation.map((item, index) => (
              <li key={item.id}>
                <a href={`#${item.id}`} onClick={() => setIsOpen(false)}>
                  <span className="navigation-index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
