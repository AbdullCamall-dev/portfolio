"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { agentLayerKeys, buildVisibility, createAgentBuildAnimation } from "@/components/build-agents";
import { createFormatCycle } from "@/components/format-cycle";
import type { Profile } from "@/content/profile";
import "./build-effect.css";

export function BuildController({ labels }: { labels: Profile["buildControls"] }) {
  const actions = useRef({ skip: () => {}, replay: () => {} });
  const [progress, setProgress] = useState({ ready: false, built: 0, total: 0, agents: 20 });

  useLayoutEffect(() => {
    const host = document.getElementById("build-experience");
    if (!host) return;
    const roots = Array.from(host.querySelectorAll<HTMLElement>('[data-build-engine="agents"]'));
    const header = roots.find((root) => root.dataset.buildSection === "header");
    const keys = new Map(roots.map((root) => [root, agentLayerKeys(root)]));
    const total = Array.from(keys.values()).reduce((sum, items) => sum + items.length, 0);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 48rem)");
    const completed = new Set<string>();
    const done = new Set<HTMLElement>();
    const engines = new Map<HTMLElement, ReturnType<typeof createAgentBuildAnimation>>();
    const cycles = new Map<HTMLElement, ReturnType<typeof createFormatCycle>>();
    let skipCycles = false;
    let active: HTMLElement | undefined;
    let disposed = false;
    let scheduled = false;
    let frame = 0;

    function sync() {
      if (scheduled || disposed) return;
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        if (!disposed) setProgress({ ready: true, built: completed.size, total,
          agents: labels.roles.reduce((sum, role) => sum + (desktop.matches ? role.desktop : role.mobile), 0) });
      });
    }
    function schedule() {
      if (disposed || frame) return;
      frame = requestAnimationFrame(() => { frame = 0; update(); });
    }
    function markDone(root: HTMLElement) {
      done.add(root);
      root.dataset.buildStatus = "done";
      root.dataset.buildState = "final";
      root.querySelectorAll("[data-build]").forEach((block) => block.setAttribute("data-build-state", "final"));
      keys.get(root)?.forEach((key) => completed.add(key));
      if (root.closest("#inicio")) delete document.documentElement.dataset.buildStartup;
      sync();
    }
    function finish(root: HTMLElement) {
      if (engines.has(root)) engines.get(root)!.finish();
      else markDone(root);
      schedule();
    }
    function finishAll() { roots.forEach(finish); delete document.documentElement.dataset.buildStartup; }
    function stopCycles() { cycles.forEach((cycle) => cycle.destroy()); cycles.clear(); }
    function cycleVisible() {
      if (skipCycles || motion.matches || document.hidden) return;
      for (const figure of host!.querySelectorAll<HTMLElement>('[data-format-cycle="true"]')) {
        const built = figure.closest<HTMLElement>("[data-build]")?.dataset.buildState === "final";
        if (!built || buildVisibility(figure) < 0.25) { cycles.get(figure)?.pause(); continue; }
        if (!cycles.has(figure)) cycles.set(figure, createFormatCycle(figure, labels.roles.find((role) => role.role === "image")!.label));
        cycles.get(figure)!.play();
      }
    }
    function enter(root: HTMLElement) {
      if (disposed || done.has(root)) return;
      let engine = engines.get(root);
      if (!engine) {
        engine = createAgentBuildAnimation(root, {
          mobile: !desktop.matches,
          locale: document.documentElement.lang,
          definitions: labels.roles,
          onLayer: (key) => { completed.add(key); sync(); schedule(); },
          onComplete: () => {
            if (active === root) active = undefined;
            markDone(root);
            schedule();
          },
        });
        if (done.has(root)) { engine.destroy(); return; }
        engines.set(root, engine);
      }
      active = root;
      engine.resume();
    }
    function update() {
      if (disposed || motion.matches || document.hidden) return;
      cycles.forEach((cycle) => cycle.pause());
      engines.forEach((engine) => engine.updateVisibility());
      const candidate = header && !done.has(header) ? { root: header, visible: 1 } : roots.filter((root) => !done.has(root)
        && (!engines.has(root) || engines.get(root)!.hasVisibleWork()))
        .map((root) => ({ root, visible: buildVisibility(root) }))
        .filter(({ root, visible }) => visible >= (engines.has(root) ? 0.1 : 0.5))
        .sort((a, b) => b.visible - a.visible)[0];
      if (active) {
        const engine = engines.get(active)!;
        const visible = buildVisibility(active);
        // A margem evita alternâncias durante pequenos movimentos de scroll.
        if (!done.has(active) && engine.hasVisibleWork() && visible >= 0.1
          && (!candidate || candidate.root === active || visible + 0.12 >= candidate.visible)) return;
        engine.pause();
        active = undefined;
      }
      // Blocos por ver não retêm os agentes nem bloqueiam a secção seguinte.
      if (candidate) enter(candidate.root);
      else cycleVisible();
    }
    function replay() {
      stopCycles(); skipCycles = false;
      active = undefined;
      engines.forEach((engine) => engine.destroy());
      delete document.documentElement.dataset.buildStartup;
      engines.clear();
      done.clear();
      completed.clear();
      roots.forEach((root) => {
        root.dataset.buildStatus = "pending";
        root.dataset.buildState = "final";
        root.removeAttribute("data-build-elapsed");
        root.querySelectorAll<HTMLElement>("[data-build]").forEach((block) => {
          block.dataset.buildState = "pending";
          block.removeAttribute("data-build-card-started");
          block.removeAttribute("data-build-card-elapsed");
        });
      });
      if (motion.matches) finishAll(); else schedule();
      sync();
    }
    function onAnchor(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link) return;
      const url = new URL(link.getAttribute("href")!, location.href);
      if (url.origin === location.origin && url.pathname === location.pathname && url.hash) schedule();
    }
    function onInteraction(event: Event) {
      if (!(event.target instanceof Element) || event.target.closest(".build-skip")) return;
      const root = event.target.closest<HTMLElement>('[data-build-engine="agents"]');
      if (root && host?.contains(root) && event.target.closest("a,button,input,textarea,select")) engines.get(root)?.revealControl(event.target);
    }
    function onLocalSkip(event: Event) {
      const root = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-build-section]") : null;
      if (root) {
        if (root.closest("#projetos")) { skipCycles = true; stopCycles(); }
        finish(root);
      }
    }
    function onVisibility() {
      if (document.hidden) {
        cycles.forEach((cycle) => cycle.pause());
        if (active) engines.get(active)?.pause();
        active = undefined;
      } else schedule();
    }
    function onMotion() { stopCycles(); if (motion.matches) finishAll(); else schedule(); }
    function onResize() {
      stopCycles();
      engines.forEach((engine) => engine.resize(!desktop.matches));
      sync();
      schedule();
    }
    function onFailure() { skipCycles = true; stopCycles(); finishAll(); }
    actions.current = { skip: () => { skipCycles = true; stopCycles(); finishAll(); }, replay };
    const observer = new IntersectionObserver(schedule, { threshold: [0, 0.05, 0.25, 0.5, 1] });
    roots.forEach((root) => observer.observe(root));
    document.addEventListener("click", onAnchor, true);
    host.addEventListener("pointerdown", onInteraction, true);
    host.addEventListener("focusin", onInteraction);
    host.addEventListener("build:finish", onLocalSkip);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("hashchange", schedule);
    window.addEventListener("popstate", schedule);
    window.addEventListener("error", onFailure);
    window.addEventListener("unhandledrejection", onFailure);
    motion.addEventListener("change", onMotion);
    desktop.addEventListener("change", onResize);
    try {
      if (motion.matches) finishAll(); else schedule();
      void document.fonts.ready.then(() => { if (!disposed) { engines.forEach((engine) => engine.resize(!desktop.matches)); schedule(); } });
      sync();
      window.dispatchEvent(new Event("portfolio:build-ready"));
    } catch { finishAll(); }
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      stopCycles();
      engines.forEach((engine) => engine.destroy());
      document.removeEventListener("click", onAnchor, true);
      host.removeEventListener("pointerdown", onInteraction, true);
      host.removeEventListener("focusin", onInteraction);
      host.removeEventListener("build:finish", onLocalSkip);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", schedule);
      window.removeEventListener("popstate", schedule);
      window.removeEventListener("error", onFailure);
      window.removeEventListener("unhandledrejection", onFailure);
      motion.removeEventListener("change", onMotion);
      desktop.removeEventListener("change", onResize);
      actions.current = { skip: () => {}, replay: () => {} };
    };
  }, [labels]);

  return (
    <aside className="build-toolbar" aria-label={labels.title} hidden={!progress.ready}>
      <div className="site-container build-toolbar-inner">
        <p aria-live="off">{progress.agents} {labels.agents} · <span data-build-progress>{String(progress.built).padStart(String(progress.total).length, "\u2007")}/{progress.total}</span> {labels.layers}</p>
        <div className="build-toolbar-actions">
          <button type="button" onClick={() => actions.current.skip()}>{labels.skipAll}</button>
          <button type="button" onClick={() => actions.current.replay()}>{labels.replay}</button>
        </div>
      </div>
    </aside>
  );
}
