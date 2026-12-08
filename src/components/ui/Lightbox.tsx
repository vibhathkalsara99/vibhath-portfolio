"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { MobileFullPageSheet } from "@/components/ui/MobileFullPageSheet";
import { useModalBack } from "@/hooks/useModalBack";
import { useSwipe } from "@/hooks/useSwipe";
import { lockScroll } from "@/lib/scrollLock";
import type { PhotoItem } from "@/types/portfolio";

const emptySubscribe = () => () => {};
const pad = (n: number) => String(n).padStart(2, "0");

interface LightboxProps {
  photos: PhotoItem[];
  initialIndex?: number;
  label: string;
  onClose: () => void;
  /** Optional mobile-only (< sm) external Prev/Next handlers (e.g. stepping across competition cards). */
  onMobilePrev?: () => void;
  onMobileNext?: () => void;
  mobileDirection?: 1 | -1;
  mobileResetKey?: string | number;
  mobileCounterText?: string;
}

export function Lightbox({
  photos,
  initialIndex = 0,
  label,
  onClose,
  onMobilePrev,
  onMobileNext,
  mobileDirection,
  mobileResetKey,
  mobileCounterText,
}: LightboxProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [index, setIndex] = useState(
    Math.max(0, Math.min(initialIndex, Math.max(0, photos.length - 1)))
  );
  const [direction, setDirection] = useState<1 | -1>(1);

  const count = photos.length;
  const step = useCallback(
    (delta: -1 | 1) => {
      if (count <= 1) return;
      setDirection(delta);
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

  // Preload adjacent photos so Next/Prev slides in without network/decode flash
  useEffect(() => {
    if (count <= 1) return;
    const prevSrc = photos[(index - 1 + count) % count]?.src;
    const nextSrc = photos[(index + 1) % count]?.src;
    [prevSrc, nextSrc].forEach((src) => {
      if (!src) return;
      const img = new window.Image();
      img.src = src;
    });
  }, [index, count, photos]);

  const hasExternalMobileNav = Boolean(onMobilePrev && onMobileNext);

  const swipe = useSwipe({
    onSwipeLeft: () => {
      if (count > 1) step(1);
      else onMobileNext?.();
    },
    onSwipeRight: () => {
      if (count > 1) step(-1);
      else onMobilePrev?.();
    },
  });

  if (!isClient || count === 0) return null;

  const active = photos[index];
  const resolvedMobilePrev =
    count > 1 ? () => step(-1) : hasExternalMobileNav ? onMobilePrev : undefined;
  const resolvedMobileNext =
    count > 1 ? () => step(1) : hasExternalMobileNav ? onMobileNext : undefined;
  const resolvedMobileKey =
    mobileResetKey !== undefined ? `${mobileResetKey}-${index}` : index;
  const resolvedMobileDirection =
    count > 1 ? direction : (mobileDirection ?? direction);
  const resolvedMobileCounter =
    count > 1
      ? `${pad(index + 1)} / ${pad(count)}`
      : mobileCounterText;

  return createPortal(
    <>
      {/* ==================== MOBILE SEPARATE SCROLLABLE PAGE (< sm) ==================== */}
      <MobileFullPageSheet
        ariaLabel={label}
        onClose={onClose}
        closeLabel="Close viewer"
        resetKey={resolvedMobileKey}
        direction={resolvedMobileDirection}
        swipeHandlers={swipe}
        onPrev={resolvedMobilePrev}
        onNext={resolvedMobileNext}
        prevLabel="Previous image"
        nextLabel="Next image"
      >
        <div className="my-auto flex w-full flex-col items-center justify-center gap-5 py-2 text-center">
          <div className="space-y-2">
            <h3 className="font-heading text-[26px] leading-tight font-semibold text-foreground">
              {label}
            </h3>
          </div>

          <div
            className="-mx-2 w-[calc(100%+1rem)] overflow-hidden border bg-black/30 select-none"
            style={{ borderColor: "var(--cs-divider)" }}
          >
            <Image
              src={active.src}
              alt={active.alt}
              width={1920}
              height={1200}
              sizes="96vw"
              quality={85}
              draggable={false}
              className="h-auto w-full object-contain select-none"
            />
          </div>

          {resolvedMobileCounter ? (
            <span
              className="inline-block rounded-full border px-3.5 py-1 font-sans text-[13px] font-semibold tabular-nums"
              style={{
                borderColor: "var(--cs-pill-border)",
                backgroundColor: "var(--cs-pill-bg)",
                color: "var(--cs-pill-text)",
              }}
            >
              {resolvedMobileCounter}
            </span>
          ) : null}

          {active.caption ? (
            <p className="font-sans text-[15px] leading-relaxed text-muted">
              {active.caption}
            </p>
          ) : null}
        </div>
      </MobileFullPageSheet>

      {/* ==================== DESKTOP LIGHTBOX MODAL (sm+ untouched) ==================== */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="modal-backdrop-enter fixed inset-0 z-50 hidden items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:flex sm:p-6"
        onClick={onClose}
        {...swipe}
      >
        <div
          className="liquid-glass modal-panel-enter relative flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl p-3 sm:p-5"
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
              sizes="(max-width: 1280px) 92vw, 1120px"
              quality={85}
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
      </div>
    </>,
    document.body
  );
}

