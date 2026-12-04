import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  index?: string;
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  className,
}: SectionHeadingProps) {
  return (
    <div data-bg-clear="soft" className={cn("space-y-2", className)}>
      <p className="font-sans text-xs font-semibold uppercase tracking-[0.1em] text-accent">
        {index ? `${index} // ${eyebrow}` : eyebrow}
      </p>
      <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-foreground">
        {title}
      </h2>
      {description ? (
        <p className="max-w-2xl text-sm leading-relaxed text-muted">
          {description}
        </p>
      ) : null}
    </div>
  );
}

