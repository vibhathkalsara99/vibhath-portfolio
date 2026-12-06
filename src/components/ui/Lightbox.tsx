"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useModalBack } from "@/hooks/useModalBack";
import { useSwipe } from "@/hooks/useSwipe";
import { lockScroll } from "@/lib/scrollLock";
import type { PhotoItem } from "@/types/portfolio";

const emptySubscribe = () => () => {};

interface LightboxProps {
  photos: PhotoItem[];
  initialIndex?: number;
  label: string;
  onClose: () => void;
}

export function Lightbox({
  photos,
  initialIndex = 0,
  label,
  onClose,
}: LightboxProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [index, setIndex] = useState(
    Math.max(0, Math.min(initialIndex, Math.max(0, photos.length - 1)))
  );

  const count = photos.length;
  const step = useCallback(
    (delta: -1 | 1) => {
      if (count <= 1) return;
      setIndex((prev) => (prev + delta + count) % count);
    },
    [count]
  );

  useModalBack(true, onClose);

  useEffect(() => {
    const unlock = lockScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, step]);

  const swipe = useSwipe({
    onSwipeLeft: () => step(1),
    onSwipeRight: () => step(-1),
  });

  if (!isClient || count === 0) return null;

  const active = photos[index];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
      onClick={onClose}
      {...swipe}
    >
      <div
        className="liquid-glass relative flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl p-3 sm:p-5"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="relative z-10 mb-3 flex items-center justify-between gap-3 px-1">
          <div className="min-w-0">
            <p className="font-sans text-xs font-medium uppercase tracking-wider text-accent">
              {label}
              {count > 1 ? ` · ${index + 1} / ${count}` : ""}
            </p>
            {active.caption ? (
              <p className="truncate text-xs text-muted">{active.caption}</p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close viewer"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--cs-glass-border)] bg-[var(--cs-control-bg)] text-foreground transition hover:border-accent"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Image Stage */}
        <div className="relative z-10 flex min-h-[260px] flex-1 items-center justify-center overflow-hidden bg-black/30">
          <Image
            src={active.src}
            alt={active.alt}
            width={1920}
            height={1200}
            sizes="(max-width: 1280px) 94vw, 1152px"
            quality={88}
            decoding="async"
            draggable={false}
            className="max-h-[82vh] w-auto max-w-full object-contain select-none"
          />

          {count > 1 ? (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous image"
                className="absolute left-3 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--cs-glass-border)] bg-black/55 text-white backdrop-blur-md transition hover:scale-105"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next image"
                className="absolute right-3 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--cs-glass-border)] bg-black/55 text-white backdrop-blur-md transition hover:scale-105"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
}

