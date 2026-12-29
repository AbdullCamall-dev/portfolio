import type { ComponentPropsWithoutRef } from "react";

export type TagProps = ComponentPropsWithoutRef<"span"> & {
  tone?: "accent" | "neutral";
};

export function Tag({ tone = "accent", className = "", ...props }: TagProps) {
  return (
    <span className={`tag tag--${tone} ${className}`.trim()} {...props} />
  );
}
