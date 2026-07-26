import { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

type Variant = "primary" | "accent" | "outline" | "ghost";

const variantClasses: Record<Variant, string> = {
  primary: "bg-primary text-white hover:bg-primary-dark",
  accent: "bg-accent text-white hover:bg-accent-dark",
  outline: "border border-ink/15 text-ink hover:border-ink/40 bg-transparent dark:border-white/15 dark:text-white dark:hover:border-white/40",
  ghost: "text-ink hover:bg-ink/5 dark:text-white dark:hover:bg-white/10",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={`${base} ${variantClasses[variant]} ${className}`} {...props} />;
}

export function LinkButton({
  variant = "primary",
  className = "",
  href,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant; href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${base} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </Link>
  );
}

export function Badge({ children, tone = "primary" }: { children: ReactNode; tone?: "primary" | "accent" | "grow" }) {
  const tones = {
    primary: "bg-primary-light text-primary-dark",
    accent: "bg-accent-light text-accent-dark",
    grow: "bg-grow-light text-grow",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-line bg-white shadow-card dark:border-dark-line dark:bg-dark-surface ${className}`}>{children}</div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={`mb-10 max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow && <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent-dark">{eyebrow}</p>}
      <h2 className="font-display text-3xl font-semibold leading-tight text-ink dark:text-white sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-base leading-relaxed text-ink/65 dark:text-white/65">{description}</p>}
    </div>
  );
}

/** The brand's signature journey marker: Learn -> Build -> Innovate -> Grow */
export function JourneyRail({ active = -1 }: { active?: number }) {
  const steps = ["Learn", "Build", "Innovate", "Grow"];
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      {steps.map((step, i) => (
        <span key={step} className="flex items-center gap-3">
          <span
            className={`text-xs font-bold uppercase tracking-widest ${
              i === active ? "text-accent-dark" : "text-ink/40"
            }`}
          >
            {step}
          </span>
          {i < steps.length - 1 && <span className="h-px w-6 build-rail" />}
        </span>
      ))}
    </div>
  );
}
