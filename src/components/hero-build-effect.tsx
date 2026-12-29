import type { ReactNode } from "react";
import { BuildSection } from "@/components/build-section";

export function HeroBuildEffect({ children, skipLabel }: { children: ReactNode; skipLabel: string }) {
  return <BuildSection skipLabel={skipLabel} variant="hero" engine="agents">{children}</BuildSection>;
}
