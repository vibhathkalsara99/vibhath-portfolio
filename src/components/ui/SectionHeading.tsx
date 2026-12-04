import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  index?: string;
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: SectionHeadingProps) {
  const isCentered = align === "center";

  return (
    <div
      data-bg-clear="soft"
      className={cn(
        "space-y-2",
        isCentered && "mx-auto flex flex-col items-center text-center",
        className
      )}
    >
      <p className="font-sans text-xs font-semibold uppercase tracking-[0.1em] text-accent sm:text-[13px]">
        {index ? `${index} // ${eyebrow}` : eyebrow}
      </p>
      <h2 className="font-heading text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "max-w-2xl text-sm leading-relaxed text-muted sm:text-base",
            isCentered && "mx-auto"
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

