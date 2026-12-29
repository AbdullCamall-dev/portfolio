"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Profile } from "@/content/profile";
import { SiteIntro } from "@/components/site-intro";
import "./build-effect.css";

const BuildController = dynamic(() => import("./build-controller").then((module) => module.BuildController), { ssr: false });

export function BuildExperience({ children, labels, intro, introWord }: {
  children: ReactNode; labels: Profile["buildControls"]; intro: Profile["intro"]; introWord: string;
}) {
  const [enabled, setEnabled] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  const completeIntro = useCallback(() => setIntroReady(true), []);
  useEffect(() => {
    if (!introReady) return;
    let idle: number | undefined;
    let timer: number | undefined;
    let frame = 0;
    let focusFrame = 0;
    let disposed = false;
    const enable = () => { if (!disposed) setEnabled(true); };
    const revealFocus = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !target.matches("a,button,input,textarea,select") ||
          !document.getElementById("build-experience")?.contains(target) || target.closest(".build-toolbar")) return;
      cancelAnimationFrame(focusFrame);
      focusFrame = requestAnimationFrame(() => {
        if (document.activeElement !== target) return;
        const box = target.getBoundingClientRect();
        const top = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
        const bottom = document.querySelector(".build-toolbar:not([hidden])")?.getBoundingClientRect().top ?? innerHeight;
        if (box.top < top + 8 || box.bottom > bottom - 8) target.scrollIntoView({ block: "center", behavior: "instant" });
      });
    };
    document.addEventListener("focusin", revealFocus);
    const schedule = () => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(enable, { timeout: 1500 });
          else timer = window.setTimeout(enable, 250);
        });
      });
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      disposed = true;
      window.removeEventListener("load", schedule);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("focusin", revealFocus);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, [introReady]);
  return (
    <div id="build-experience" className="build-experience">
      <SiteIntro content={intro} word={introWord} onComplete={completeIntro} />
      <div id="site-content">{children}</div>
      {enabled && <BuildController labels={labels} />}
    </div>
  );
}
