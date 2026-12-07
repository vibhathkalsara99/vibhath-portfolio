"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

const pad = (n: number) => String(n).padStart(2, "0");
const MAX_VISIBLE_DOTS = 7;

interface MobileDeckPaginationProps {
  activeIndex: number;
  total: number;
  label: string;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
  className?: string;
}

/**
 * Compact mobile-only pagination footer matching the Projects mobile deck:
 * circular Prev button, `01 / NN` counter, animated indicator pills (windowed
 * smoothly when `total > 7` so narrow viewports never overflow), and circular Next button.
 */
export function MobileDeckPagination({
  activeIndex,
  total,
  label,
  onPrev,
  onNext,
  onSelect,
  className,
}: MobileDeckPaginationProps) {
  if (total <= 0) return null;

  const safeIndex = Math.min(Math.max(0, activeIndex), total - 1);
  const visibleCount = Math.min(total, MAX_VISIBLE_DOTS);
  const half = Math.floor(visibleCount / 2);
  const windowStart =
    total <= MAX_VISIBLE_DOTS
      ? 0
      : Math.max(0, Math.min(safeIndex - half, total - visibleCount));
  const windowEnd = windowStart + visibleCount;

  const dotIndices: number[] = [];
  for (let i = windowStart; i < windowEnd; i += 1) {
    dotIndices.push(i);
  }

  return (
    <div
      data-bg-clear="soft"
      className={cn(
        "flex items-center justify-center gap-3 px-1 sm:hidden",
        className
      )}
    >
      {total > 1 ? (
        <button
          type="button"
          onClick={onPrev}
          aria-label={`Previous ${label}`}
          className="liquid-glass liquid-glass-interactive inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}

      <div className="flex items-center gap-3">
        <span className="font-sans text-xs font-medium text-muted tabular-nums">
          <strong className="font-semibold text-foreground">
            {pad(safeIndex + 1)}
          </strong>{" "}
          / {pad(total)}
        </span>

        {total > 1 ? (
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {dotIndices.map((i) => {
              const isActive = i === safeIndex;
              const isTrimmedEdge =
                !isActive &&
                ((i === windowStart && windowStart > 0) ||
                  (i === windowEnd - 1 && windowEnd < total));
              return (
                <button
                  key={`${label}-dot-${i}`}
                  type="button"
                  tabIndex={-1}
                  onClick={() => onSelect(i)}
                  className={cn(
                    "h-1.5 cursor-pointer rounded-full transition-all duration-300",
                    isActive
                      ? "w-6 bg-accent"
                      : isTrimmedEdge
                        ? "w-1 bg-muted/25 hover:bg-muted/55"
                        : "w-1.5 bg-muted/35 hover:bg-muted/65"
                  )}
                />
              );
            })}
          </div>
        ) : null}
      </div>

      {total > 1 ? (
        <button
          type="button"
          onClick={onNext}
          aria-label={`Next ${label}`}
          className="liquid-glass liquid-glass-interactive inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

