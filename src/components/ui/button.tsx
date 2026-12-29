import type { ComponentPropsWithRef } from "react";

type ButtonStyle = {
  variant?: "primary" | "secondary" | "quiet";
  className?: string;
};

export type ButtonProps = ButtonStyle &
  (
    | (ComponentPropsWithRef<"a"> & { href: string })
    | (ComponentPropsWithRef<"button"> & { href?: never })
  );

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  const classes = `button button--${variant} ${className}`.trim();

  if (props.href !== undefined) {
    const rel = [...new Set(["noopener", "noreferrer", ...(props.rel ?? "").split(/\s+/).filter(Boolean)])].join(" ");
    return <a className={classes} {...props} rel={rel} />;
  }

  return <button type="button" className={classes} {...props} />;
}
