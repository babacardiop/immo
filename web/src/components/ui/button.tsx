import * as React from "react";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "outline";
};

export function Button({
  className = "",
  variant = "primary",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-[var(--radius-md)] px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: "bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-[var(--on-brand)]",
    secondary:
      "border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-sunken)]",
    outline:
      "border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--brand)]",
    ghost:
      "bg-transparent text-[var(--brand)] hover:bg-[var(--brand-soft)]",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
