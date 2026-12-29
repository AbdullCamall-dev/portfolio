"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import type { Profile } from "@/content/profile";
import "./site-intro.css";

export function SiteIntro({ content, word, onComplete }: {
  content: Profile["intro"]; word: string; onComplete: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const shouldPlay = useRef<boolean | null>(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    shouldPlay.current ??= Boolean(root.dataset.intro) && !location.hash && !motion.matches;
    if (!shouldPlay.current || location.hash || motion.matches) {
      delete root.dataset.intro;
      if (motion.matches || location.hash) delete root.dataset.buildStartup;
      window.dispatchEvent(new Event("portfolio:intro-finished"));
      onComplete();
      return;
    }
    const overlay = host.current!;
    const site = document.getElementById("site-content")!;
    const skip = overlay.querySelector<HTMLButtonElement>("[data-intro-skip]")!;
    const dot = overlay.querySelector<HTMLElement>(".intro-dot")!;
    const stem = overlay.querySelector<HTMLElement>(".intro-stem")!;
    const needle = overlay.querySelector<HTMLElement>(".intro-needle")!;
    const symbol = overlay.querySelector<HTMLElement>(".intro-symbol")!;
    const first = overlay.querySelector<HTMLElement>(".intro-first")!;
    const last = overlay.querySelector<HTMLElement>(".intro-last")!;
    const portfolio = overlay.querySelector<SVGSVGElement>(".intro-word")!;
    const originalInert = site.inert;
    const previousFocus = document.activeElement;
    let ended = false;
    const timeline = gsap.timeline({ paused: true });
    root.dataset.intro = "running";
    root.dataset.buildStartup = "true";
    site.inert = true;
    skip.focus({ preventScroll: true });

    function finish(failed = false) {
      if (ended) return;
      ended = true;
      timeline.kill();
      delete root.dataset.intro;
      if (failed) delete root.dataset.buildStartup;
      site.inert = originalInert;
      if (document.activeElement === skip) {
        const target = previousFocus instanceof HTMLElement && previousFocus !== document.body
          ? previousFocus : document.getElementById("conteudo");
        target?.focus({ preventScroll: true });
      }
      window.dispatchEvent(new Event("portfolio:intro-finished"));
      onComplete();
    }
    const complete = () => finish();
    const fail = () => finish(true);
    const onMotion = () => { if (motion.matches) finish(true); };
    const preventScroll = (event: Event) => { if (!ended) event.preventDefault(); };
    const onKey = (event: KeyboardEvent) => {
      if (ended) return;
      if (event.key === "Escape") finish();
      if (["Tab", "PageDown", "PageUp", "Home", "End", "ArrowDown", "ArrowUp", " "].includes(event.key)) {
        // Espaço no botão mantém a activação nativa.
        if (event.key === " " && event.target === skip) return;
        event.preventDefault();
        skip.focus({ preventScroll: true });
      }
    };
    skip.addEventListener("click", complete);
    window.addEventListener("portfolio:intro-skip", complete);
    window.addEventListener("portfolio:intro-timeout", fail);
    window.addEventListener("hashchange", complete);
    window.addEventListener("resize", complete);
    window.addEventListener("error", fail);
    window.addEventListener("unhandledrejection", fail);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });
    motion.addEventListener("change", onMotion);
    try {
      const from = portfolio.getBoundingClientRect();
      const target = document.querySelector<SVGSVGElement>(".hero-word")!.getBoundingClientRect();
      timeline.fromTo(dot, { y: -innerHeight * 0.6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.62, ease: "bounce.out" }, 0);
      timeline.fromTo(stem, { y: -innerHeight * 0.6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.in" }, 0.5);
      timeline.to(stem, { y: 4, duration: 0.08 }, 1);
      timeline.to(stem, { y: 0, duration: 0.12, ease: "power2.out" }, 1.08);
      timeline.to(needle, { rotation: -47, duration: 0.4, ease: "power2.inOut" }, 1.2);
      timeline.to(needle, { rotation: -43, duration: 0.16, ease: "power2.out" }, 1.6);
      timeline.fromTo(first, { x: 12, opacity: 0 }, { x: 0, opacity: 1, duration: 0.24 }, 1.4);
      timeline.to(needle, { rotation: 47, duration: 0.62, ease: "power2.inOut" }, 1.82);
      timeline.to(needle, { rotation: 43, duration: 0.14, ease: "power2.out" }, 2.44);
      timeline.fromTo(last, { x: -12, opacity: 0 }, { x: 0, opacity: 1, duration: 0.24 }, 2.22);
      timeline.to(needle, { rotation: 0, duration: 0.4, ease: "power2.inOut" }, 2.68);
      timeline.to([symbol, first, last], { opacity: 0, duration: 0.24 }, 3.08);
      timeline.fromTo(portfolio, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.26, ease: "power2.out" }, 3.32);
      timeline.to(portfolio, { x: target.left - from.left, y: target.top - from.top,
        scaleX: target.width / from.width, scaleY: target.height / from.height,
        transformOrigin: "0 0", duration: 0.84, ease: "power3.inOut" }, 3.66);
      timeline.eventCallback("onComplete", complete);
      timeline.play();
    } catch { fail(); }
    return () => {
      timeline.kill();
      gsap.set([dot, stem, needle, symbol, first, last, portfolio], { clearProps: "all" });
      site.inert = originalInert;
      delete root.dataset.intro;
      delete root.dataset.buildStartup;
      skip.removeEventListener("click", complete);
      window.removeEventListener("portfolio:intro-skip", complete);
      window.removeEventListener("portfolio:intro-timeout", fail);
      window.removeEventListener("hashchange", complete);
      window.removeEventListener("resize", complete);
      window.removeEventListener("error", fail);
      window.removeEventListener("unhandledrejection", fail);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
      motion.removeEventListener("change", onMotion);
    };
  }, [onComplete]);

  return (
    <div className="site-intro" ref={host} role="dialog" aria-modal="true" aria-label={content.label}>
      <button className="intro-skip button button--secondary" type="button" data-intro-skip>{content.skip}</button>
      <div aria-hidden="true">
        <div className="intro-symbol">
          <span className="intro-dot" />
          <span className="intro-needle"><span className="intro-stem" /></span>
        </div>
        <span className="intro-name intro-first">{content.firstName}</span>
        <span className="intro-name intro-last">{content.lastName}</span>
        <svg className="intro-word" viewBox="0 0 1200 210" focusable="false">
          <text x="0" y="170" textLength="1200" lengthAdjust="spacingAndGlyphs">{word}</text>
        </svg>
      </div>
    </div>
  );
}
