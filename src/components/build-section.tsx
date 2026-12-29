"use client";

import type { ReactNode } from "react";
import "./build-effect.css";

export function BuildSection({ children, skipLabel, variant = "section", engine = "agents" }: {
  children: ReactNode;
  skipLabel: string;
  variant?: "hero" | "section" | "footer" | "header";
  engine?: "agents";
}) {
  return (
    <div className="build-scope" data-build-section={variant} data-build-engine={engine} data-build-state="final" data-build-status="pending">
      {variant !== "header" && <button className="build-skip button button--secondary" type="button"
        onClick={(event) => event.currentTarget.dispatchEvent(new CustomEvent("build:finish", { bubbles: true }))}>
        {skipLabel}
      </button>}
      {children}
      <div className="build-overlay" aria-hidden="true">
        <div className="build-frames" />
        <div className="build-agent-pool" />
      </div>
    </div>
  );
}
