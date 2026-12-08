"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  X,
} from "lucide-react";
import { MobileFullPageSheet } from "@/components/ui/MobileFullPageSheet";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { beyondGallery } from "@/data/profile";
import { useModalBack } from "@/hooks/useModalBack";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSwipe } from "@/hooks/useSwipe";
import { cn } from "@/lib/cn";
import { lockScroll } from "@/lib/scrollLock";
import type { BeyondCategory, GalleryItem } from "@/types/portfolio";

type GalleryFilter = "All" | BeyondCategory;

const GALLERY_FILTERS: GalleryFilter[] = [
  "All",
  "Volunteering",
  "Exhibitions & Tech",
  "Community & Leadership",
  "Industry Visits",
  "Life",
];

const CARD_GAP = 16; // matches gap-4
const DRIFT_PX_PER_SEC = 34; // calm, readable slow marquee pace (identical for both rows)
const ROW_STAGGER_PX = 190; // subtle brickwork stagger for row 2 on initial load
const emptySubscribe = () => () => { };
const pad = (n: number) => String(n).padStart(2, "0");

interface IndexedGalleryItem {
  item: GalleryItem;
  filteredIndex: number;
}

function wrapOffset(val: number, loopWidth: number) {
  if (loopWidth <= 0) return 0;
  let next = val % loopWidth;
  if (next < 0) next += loopWidth;
  return next;
}

export function BeyondCodeSection() {
  const [popupIndex, setPopupIndex] = React.useState<number | null>(null);
  const [isHovered, setIsHovered] = React.useState(false);
  const [manualPaused, setManualPaused] = React.useState(false);

  const sectionRef = React.useRef<HTMLDivElement>(null);
  const trackRefs = React.useRef<
    [HTMLDivElement | null, HTMLDivElement | null]
  >([null, null]);
  const firstSetRefs = React.useRef<
    [HTMLDivElement | null, HTMLDivElement | null]
  >([null, null]);

  // Row 0 moves LEFT (+offset), Row 1 moves RIGHT (-offset) at the exact same pace
  const offsetsRef = React.useRef<[number, number]>([0, ROW_STAGGER_PX]);
  const loopWidthsRef = React.useRef<[number, number]>([0, 0]);
  const velocityScaleRef = React.useRef(1); // smooth inertia coasting (1 -> 0 on hover/pause)
  const hoveredRef = React.useRef(false);
  const pausedRef = React.useRef(false);
  const popupOpenRef = React.useRef(false);
  const dragRowRef = React.useRef<0 | 1 | null>(null);
  const didDragRef = React.useRef(false);
  const dragStartXRef = React.useRef(0);
  const dragStartOffsetRef = React.useRef(0);

  const reduced = useReducedMotion();

  const filtered = beyondGallery;

  const counts: Record<GalleryFilter, number> = {
    All: beyondGallery.length,
    Volunteering: 0,
    "Exhibitions & Tech": 0,
    "Community & Leadership": 0,
    "Industry Visits": 0,
    Life: 0,
  };
  for (const item of beyondGallery) {
    counts[item.category] += 1;
  }

  // Distribute items cleanly across 2 rows (alternating so both rows stay balanced)
  const rowItems: [IndexedGalleryItem[], IndexedGalleryItem[]] = [[], []];
  filtered.forEach((item, filteredIndex) => {
    const targetRow = filtered.length > 1 ? filteredIndex % 2 : 0;
    rowItems[targetRow].push({ item, filteredIndex });
  });

  // Keep refs synced for the rAF loop without re-subscribing
  React.useEffect(() => {
    hoveredRef.current = isHovered;
  }, [isHovered]);

  React.useEffect(() => {
    pausedRef.current = manualPaused;
  }, [manualPaused]);

  React.useEffect(() => {
    popupOpenRef.current = popupIndex !== null;
  }, [popupIndex]);

  // Cache loop widths via ResizeObserver so the 60fps rAF marquee loop never triggers layout reads
  React.useEffect(() => {
    const measure = () => {
      for (let r = 0; r < 2; r += 1) {
        const setEl = firstSetRefs.current[r];
        loopWidthsRef.current[r] = setEl ? setEl.offsetWidth + CARD_GAP : 0;
      }
    };

    offsetsRef.current = [0, ROW_STAGGER_PX];
    measure();

    for (let r = 0; r < 2; r += 1) {
      const trackEl = trackRefs.current[r];
      if (!trackEl) continue;
      const loopWidth = loopWidthsRef.current[r];
      const initial =
        loopWidth > CARD_GAP ? wrapOffset(offsetsRef.current[r], loopWidth) : 0;
      offsetsRef.current[r] = initial;
      trackEl.style.transform = `translate3d(-${initial.toFixed(2)}px, 0, 0)`;
    }

    const ro = new ResizeObserver(measure);
    if (firstSetRefs.current[0]) ro.observe(firstSetRefs.current[0]);
    if (firstSetRefs.current[1]) ro.observe(firstSetRefs.current[1]);
    return () => ro.disconnect();
  }, []);

  // Continuous 60fps dual-row opposite-direction marquee with smooth inertia coasting
  React.useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || reduced || filtered.length === 0) return;

    let rafId = 0;
    let visible = false;
    let lastTime = 0;

    const step = (now: number) => {
      rafId = 0;
      if (!visible) return;

      const dt = lastTime > 0 ? Math.min(0.05, (now - lastTime) / 1000) : 0;
      lastTime = now;

      // Smooth inertia deceleration/acceleration on hover or pause
      const wantPause =
        hoveredRef.current || pausedRef.current || popupOpenRef.current;
      const targetScale = wantPause ? 0 : 1;
      velocityScaleRef.current +=
        (targetScale - velocityScaleRef.current) * Math.min(1, dt * 8.5);
      if (Math.abs(targetScale - velocityScaleRef.current) < 0.004) {
        velocityScaleRef.current = targetScale;
      }

      const delta = DRIFT_PX_PER_SEC * velocityScaleRef.current * dt;

      if (delta > 0) {
        for (let r = 0; r < 2; r += 1) {
          if (dragRowRef.current === r) continue;
          const trackEl = trackRefs.current[r];
          if (!trackEl) continue;

          const loopWidth = loopWidthsRef.current[r];
          if (loopWidth <= CARD_GAP) continue;

          // Row 0: +delta (cards glide LEFT) | Row 1: -delta (cards glide RIGHT)
          const dir = r === 0 ? 1 : -1;
          const next = wrapOffset(offsetsRef.current[r] + dir * delta, loopWidth);
          offsetsRef.current[r] = next;
          trackEl.style.transform = `translate3d(-${next.toFixed(2)}px, 0, 0)`;
        }
      }

      rafId = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        if (visible && !rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(step);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: "180px 0px" }
    );
    io.observe(sectionEl);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [reduced, filtered.length]);

  // Window-level pointer drag listeners so normal clicks on cards are never stolen by pointer capture
  React.useEffect(() => {
    if (reduced) return;

    const onWindowPointerMove = (event: PointerEvent) => {
      const rowIdx = dragRowRef.current;
      if (rowIdx === null) return;
      const trackEl = trackRefs.current[rowIdx];
      const setEl = firstSetRefs.current[rowIdx];
      if (!trackEl || !setEl) return;

      const dx = event.clientX - dragStartXRef.current;
      if (!didDragRef.current && Math.abs(dx) <= 6) return;
      didDragRef.current = true;

      const loopWidth = setEl.offsetWidth + CARD_GAP;
      if (loopWidth <= CARD_GAP) return;

      const next = wrapOffset(dragStartOffsetRef.current - dx, loopWidth);
      offsetsRef.current[rowIdx] = next;
      trackEl.style.transform = `translate3d(-${next.toFixed(2)}px, 0, 0)`;
    };

    const onWindowPointerEnd = () => {
      if (dragRowRef.current === null) return;
      dragRowRef.current = null;
      if (didDragRef.current) {
        window.setTimeout(() => {
          didDragRef.current = false;
        }, 0);
      }
    };

    window.addEventListener("pointermove", onWindowPointerMove);
    window.addEventListener("pointerup", onWindowPointerEnd);
    window.addEventListener("pointercancel", onWindowPointerEnd);
    return () => {
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowPointerEnd);
      window.removeEventListener("pointercancel", onWindowPointerEnd);
    };
  }, [reduced]);

  const handleRowPointerDown = (
    rowIdx: 0 | 1,
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (reduced || event.button !== 0) return;
    if (typeof window !== "undefined" && window.innerWidth < 640) return;
    dragRowRef.current = rowIdx;
    didDragRef.current = false;
    dragStartXRef.current = event.clientX;
    dragStartOffsetRef.current = offsetsRef.current[rowIdx];
  };

  const handleCardClick = (itemIndex: number) => {
    // On mobile (< sm), moving gallery images are non-clickable; users open via "View Full Gallery"
    if (typeof window !== "undefined" && window.innerWidth < 640) return;
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    setPopupIndex(itemIndex);
  };

  const isMovementPaused = isHovered || manualPaused || popupIndex !== null;

  return (
    <div ref={sectionRef} className="space-y-8 sm:space-y-10">
      <MotionReveal>
        <SectionHeading
          align="center"
          index="07"
          eyebrow="Beyond Code"
          title="Moments outside the IDE."
          description="Volunteering, tech exhibitions, industry visits, leadership, and campus life beyond the terminal."
        />
        <p className="mt-3 hidden text-center font-sans text-xs font-medium text-muted/85 sm:block">
          <span>Hover to pause</span>
          <span className="mx-2 text-accent" aria-hidden="true">
            ·
          </span>
          <span>Click any card to view</span>
        </p>
      </MotionReveal>

      {/* View-Only Category Summary Pills + Play/Pause Control (Desktop sm+ only) */}
      <div
        data-bg-clear="soft"
        className="hidden sm:flex sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3"
      >
        <div
          aria-label="Gallery categories"
          className="flex max-w-full flex-wrap items-center justify-center gap-2 sm:justify-start"
        >
          {GALLERY_FILTERS.filter(
            (cat) => cat === "All" || counts[cat] > 0
          ).map((cat) => {
            const isAll = cat === "All";
            return (
              <span
                key={cat}
                className={cn(
                  "inline-flex shrink-0 items-center rounded-full border px-3 py-1.5 font-sans text-xs font-medium whitespace-nowrap select-none sm:px-3.5 sm:text-[13px]",
                  isAll
                    ? "border-accent/50 text-foreground"
                    : "border-[var(--cs-glass-border)] bg-[var(--cs-glass-bg)] text-muted"
                )}
                style={
                  isAll ? { backgroundColor: "var(--cs-pill-bg)" } : undefined
                }
              >
                <span>{cat}</span>
                <span
                  className={cn(
                    "ml-1.5 tabular-nums",
                    isAll ? "text-accent" : "opacity-70"
                  )}
                >
                  {counts[cat]}
                </span>
              </span>
            );
          })}
        </div>

        {/* Play / Pause Control */}
        {!reduced ? (
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setManualPaused((prev) => !prev)}
              aria-label={
                manualPaused ? "Resume gallery motion" : "Pause gallery motion"
              }
              className="liquid-glass liquid-glass-interactive inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 font-sans text-xs font-medium text-foreground"
            >
              {isMovementPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>{manualPaused ? "Resume" : "Paused"}</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>
          </div>
        ) : null}
      </div>

      {/* ==================== DUAL-ROW OPPOSITE-DIRECTION MARQUEE ==================== */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsHovered(true)}
        onBlurCapture={() => setIsHovered(false)}
        className="space-y-4"
      >
        {([0, 1] as const).map((rowIdx) => {
          const items = rowItems[rowIdx];
          if (items.length === 0) return null;

          const cloneCopies = reduced
            ? 0
            : Math.max(2, Math.ceil(8 / Math.max(1, items.length)));

          return (
            <div
              key={`gallery-row-${rowIdx}`}
              onPointerDown={(event) => handleRowPointerDown(rowIdx, event)}
              className={cn(
                "relative -mx-1 touch-pan-y py-2 select-none sm:py-2.5",
                reduced
                  ? "no-scrollbar overflow-x-auto px-1"
                  : "beyond-marquee-mask cursor-grab overflow-hidden active:cursor-grabbing"
              )}
            >
              <div
                ref={(el) => {
                  trackRefs.current[rowIdx] = el;
                }}
                className="flex w-max items-stretch gap-4 will-change-transform"
              >
                {/* Primary Card Set */}
                <div
                  ref={(el) => {
                    firstSetRefs.current[rowIdx] = el;
                  }}
                  className="flex shrink-0 items-stretch gap-4"
                >
                  {items.map(({ item, filteredIndex }) => (
                    <GalleryMarqueeCard
                      key={item.id}
                      item={item}
                      index={filteredIndex}
                      onOpen={() => handleCardClick(filteredIndex)}
                    />
                  ))}
                </div>

                {/* Seamless Cloned Sets for Continuous Infinite Loop in Both Directions */}
                {Array.from({ length: cloneCopies }).map((_, copyIdx) => (
                  <div
                    key={`row-${rowIdx}-clone-set-${copyIdx}`}
                    aria-hidden="true"
                    className={cn(
                      "shrink-0 items-stretch gap-4",
                      copyIdx > 0 && items.length >= 4
                        ? "hidden sm:flex"
                        : "flex"
                    )}
                  >
                    {items.map(({ item, filteredIndex }) => (
                      <GalleryMarqueeCard
                        key={`row-${rowIdx}-clone-${copyIdx}-${item.id}`}
                        item={item}
                        index={filteredIndex}
                        isClone
                        onOpen={() => handleCardClick(filteredIndex)}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile-Only View Full Gallery Button Below the 2 Moving Rows (< sm) */}
      {filtered.length > 0 ? (
        <div className="flex justify-center pt-1 sm:hidden">
          <button
            type="button"
            onClick={() => setPopupIndex(0)}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-3 font-sans text-sm font-semibold text-white shadow-lg transition active:scale-[0.98]"
            style={{ background: "var(--cs-btn-primary)" }}
          >
            <span>View Full Gallery</span>
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Full-Screen Photo Popup Modal */}
      {popupIndex !== null && filtered[popupIndex] ? (
        <GalleryPopupModal
          items={filtered}
          initialIndex={popupIndex}
          onClose={() => setPopupIndex(null)}
        />
      ) : null}
    </div>
  );
}

interface GalleryMarqueeCardProps {
  item: GalleryItem;
  index: number;
  isClone?: boolean;
  onOpen: () => void;
}

function GalleryMarqueeCard({
  item,
  index,
  isClone = false,
  onOpen,
}: GalleryMarqueeCardProps) {
  return (
    <button
      type="button"
      tabIndex={isClone ? -1 : 0}
      onClick={onOpen}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`View photo: ${item.title}`}
      className="gallery-hover-border group pointer-events-none relative block aspect-[4/3] w-[264px] shrink-0 overflow-hidden rounded-xl border p-0 text-left select-none [contain:layout_style_paint] transition-transform duration-300 ease-out sm:pointer-events-auto sm:w-[372px] sm:cursor-pointer sm:hover:-translate-y-1"
      style={{
        borderColor: "var(--cs-glass-border)",
        backgroundColor: "var(--cs-control-bg)",
      }}
    >
      {/* Full-Bleed Edge-to-Edge Photo */}
      <div className="absolute inset-0 h-full w-full overflow-hidden">
        <SmartCropImage
          src={item.src}
          alt={item.alt ?? item.title}
          width={760}
          height={570}
          sizes="(max-width: 640px) 264px, 372px"
          focus={item.focus}
          className="block h-full w-full object-cover transition-transform duration-500 ease-out select-none group-hover:scale-[1.05]"
          fallback={<GalleryPhotoFallback item={item} index={index} />}
        />
      </div>

      {/* Top Overlay: Category Pill + Year Badge (no mobile GPU backdrop-blur per card) */}
      <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-10 flex items-center justify-between gap-2">
        <span className="rounded-full border border-white/20 bg-black/72 px-2.5 py-0.5 font-sans text-[11px] font-medium text-white sm:bg-black/55 sm:backdrop-blur-md">
          {item.category}
        </span>
        <span className="rounded-full border border-white/20 bg-black/72 px-2 py-0.5 font-sans text-[11px] font-semibold text-white/95 tabular-nums sm:bg-black/55 sm:backdrop-blur-md">
          {item.year}
        </span>
      </div>

      {/* Resting Bottom Scrim: Minimal Title + Org (fades cleanly as drawer rises) */}
      <div className="pointer-events-none absolute -inset-x-px -bottom-px h-24 bg-gradient-to-t from-black/85 via-black/40 to-transparent transition-opacity duration-200 group-hover:opacity-0 group-focus-visible:opacity-0" />
      <div className="pointer-events-none absolute inset-x-3 bottom-2.5 z-10 transition-opacity duration-200 group-hover:opacity-0 group-focus-visible:opacity-0">
        <div className="min-w-0">
          <h3 className="truncate font-heading text-[15px] font-semibold text-white drop-shadow-sm">
            {item.title}
          </h3>
          <p className="truncate font-sans text-xs text-white/75">
            {item.org}
          </p>
        </div>
      </div>

      {/* Photo-First Frosted Caption Drawer (desktop sm+ hover only) */}
      <div className="pointer-events-none absolute -inset-x-px -bottom-px z-20 hidden translate-y-[102%] border-t border-white/10 bg-black/80 px-3.5 py-3 opacity-0 backdrop-blur-md transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:block">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate font-heading text-sm font-semibold text-white sm:text-[15px]">
            {item.title}
          </h3>
          <span className="inline-flex shrink-0 items-center gap-1 font-sans text-[11px] font-semibold text-accent">
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
            <span>View</span>
          </span>
        </div>
        <p className="truncate font-sans text-xs font-medium text-sky-300">
          {item.org}
        </p>
        <p className="mt-1 line-clamp-2 font-sans text-xs leading-snug text-white/85">
          {item.caption}
        </p>
      </div>
    </button>
  );
}

function SmartCropImage({
  src,
  alt,
  width,
  height,
  sizes,
  focus,
  className,
  fallback,
}: {
  src?: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  focus?: string;
  className?: string;
  fallback: React.ReactNode;
}) {
  const [portraitSrc, setPortraitSrc] = React.useState<string | null>(null);
  const isPortrait = Boolean(src && portraitSrc === src);

  const handleLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    if (
      src &&
      img.naturalHeight > 0 &&
      img.naturalWidth / img.naturalHeight < 1.2
    ) {
      setPortraitSrc(src);
    }
  };

  const objectPosition = focus ?? (isPortrait ? "50% 0%" : undefined);

  return (
    <SafeImage
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      onLoad={handleLoad}
      className={className}
      style={objectPosition ? { objectPosition } : undefined}
      fallback={fallback}
    />
  );
}

function GalleryPhotoFallback({
  item,
  index,
}: {
  item: GalleryItem;
  index: number;
}) {
  const isEven = index % 2 === 0;

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-4 select-none"
      style={{
        background: isEven
          ? "linear-gradient(135deg, rgba(234, 88, 12, 0.28) 0%, rgba(15, 23, 42, 0.86) 56%, rgba(2, 132, 199, 0.28) 100%)"
          : "linear-gradient(135deg, rgba(2, 132, 199, 0.28) 0%, rgba(15, 23, 42, 0.86) 56%, rgba(234, 88, 12, 0.26) 100%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(rgba(226,232,240,0.8) 0.75px, transparent 0.75px)",
          backgroundSize: "16px 16px",
        }}
      />

      <div className="relative z-10 my-auto flex flex-col items-center justify-center pt-4 text-center">
        <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/35 text-accent backdrop-blur-sm">
          <Camera className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="max-w-[90%] truncate font-heading text-xs font-semibold text-white sm:text-sm">
          {item.title}
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between font-sans text-[11px] text-slate-300/75">
        <span>/public/images/beyond/</span>
        <span className="tabular-nums">{item.year}</span>
      </div>
    </div>
  );
}

interface GalleryPopupModalProps {
  items: GalleryItem[];
  initialIndex: number;
  onClose: () => void;
}

function GalleryPopupModal({
  items,
  initialIndex,
  onClose,
}: GalleryPopupModalProps) {
  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [index, setIndex] = React.useState(
    Math.max(0, Math.min(initialIndex, Math.max(0, items.length - 1)))
  );
  const [direction, setDirection] = React.useState<1 | -1>(1);

  const count = items.length;
  const step = React.useCallback(
    (delta: -1 | 1) => {
      if (count <= 1) return;
      setDirection(delta);
      setIndex((prev) => (prev + delta + count) % count);
    },
    [count]
  );

  useModalBack(true, onClose);

  React.useEffect(() => {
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

  // Preload adjacent gallery photos so Next/Prev glides smoothly with zero flash
  React.useEffect(() => {
    if (count <= 1) return;
    const prevSrc = items[(index - 1 + count) % count]?.src;
    const nextSrc = items[(index + 1) % count]?.src;
    [prevSrc, nextSrc].forEach((src) => {
      if (!src) return;
      const img = new window.Image();
      img.src = src;
    });
  }, [index, count, items]);

  const swipe = useSwipe({
    onSwipeLeft: () => step(1),
    onSwipeRight: () => step(-1),
  });

  if (!isClient || count === 0) return null;

  const active = items[index];

  return createPortal(
    <>
      {/* ==================== MOBILE SEPARATE SCROLLABLE GALLERY PAGE (< sm) ==================== */}
      <MobileFullPageSheet
        ariaLabel={`${active.title} photo viewer`}
        onClose={onClose}
        closeLabel="Close photo gallery"
        resetKey={index}
        direction={direction}
        swipeHandlers={swipe}
        onPrev={count > 1 ? () => step(-1) : undefined}
        onNext={count > 1 ? () => step(1) : undefined}
        prevLabel="Previous photo"
        nextLabel="Next photo"
        onContextMenu={(e) => e.preventDefault()}
      >
        <div className="my-auto flex w-full flex-col items-center justify-center gap-5 py-2 text-center">
          {/* Top Metadata Header (Centered & Scaled Up) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-center">
              <span
                className="rounded-full px-3.5 py-1 font-sans text-[13px] font-semibold"
                style={{
                  backgroundColor: "var(--cs-pill-bg)",
                  color: "var(--cs-pill-text)",
                }}
              >
                {active.category}
              </span>
            </div>

            <h3 className="font-heading text-[26px] leading-tight font-semibold text-foreground">
              {active.title}
            </h3>

            <p className="font-sans text-[15px] font-medium text-accent-secondary">
              {active.org}
            </p>
          </div>

          {/* Larger Full-Width Photo Stage */}
          <div
            className="relative -mx-2 aspect-[4/3] w-[calc(100%+1rem)] overflow-hidden border bg-black/35 select-none"
            style={{ borderColor: "var(--cs-divider)" }}
          >
            <SmartCropImage
              key={`mobile-gallery-${active.id}`}
              src={active.src}
              alt={active.alt ?? active.title}
              width={1600}
              height={1200}
              focus={active.focus}
              className="h-full w-full object-cover select-none"
              fallback={<GalleryPhotoFallback item={active} index={index} />}
            />
          </div>

          {/* Year & Current Page Number Pills Below the Image */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span
              className="rounded-full border px-3.5 py-1 font-sans text-[13px] font-semibold text-foreground tabular-nums"
              style={{
                borderColor: "var(--cs-divider)",
                backgroundColor: "var(--cs-control-bg)",
              }}
            >
              {active.year}
            </span>
            <span
              className="rounded-full border px-3.5 py-1 font-sans text-[13px] font-semibold tabular-nums"
              style={{
                borderColor: "var(--cs-pill-border)",
                backgroundColor: "var(--cs-pill-bg)",
                color: "var(--cs-pill-text)",
              }}
            >
              {pad(index + 1)} / {pad(count)}
            </span>
          </div>

          {/* Full Caption */}
          <p className="font-sans text-[15px] leading-relaxed text-muted">
            {active.caption}
          </p>
        </div>
      </MobileFullPageSheet>

      {/* ==================== DESKTOP PHOTO POPUP MODAL (sm+ untouched) ==================== */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${active.title} photo viewer`}
        className="modal-backdrop-enter fixed inset-0 z-50 hidden items-center justify-center bg-black/82 p-4 backdrop-blur-md sm:flex sm:p-6"
        onClick={onClose}
        onContextMenu={(e) => e.preventDefault()}
        {...swipe}
      >
      <div
        className="liquid-glass modal-panel-enter relative flex max-h-[90svh] w-full max-w-4xl flex-col overflow-y-auto rounded-xl p-4 sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top Metadata & Close */}
        <div className="relative z-10 mb-3.5 flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 font-sans text-xs font-semibold"
                style={{
                  backgroundColor: "var(--cs-pill-bg)",
                  color: "var(--cs-pill-text)",
                }}
              >
                {active.category}
              </span>
              <span className="font-sans text-xs font-medium text-muted tabular-nums">
                {active.year}
              </span>
            </div>
            <h3 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
              {active.title}
            </h3>
            <p className="font-sans text-xs font-medium text-accent-secondary sm:text-sm">
              {active.org}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo popup"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--cs-glass-border)] bg-[var(--cs-control-bg)] text-foreground transition hover:border-accent"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Large Image Stage with Prev / Next Controls */}
        <div
          className="relative z-10 flex aspect-[16/10] w-full flex-1 items-center justify-center overflow-hidden border bg-black/35 select-none"
          style={{ borderColor: "var(--cs-divider)" }}
        >
          <SmartCropImage
            key={active.id}
            src={active.src}
            alt={active.alt ?? active.title}
            width={1600}
            height={1000}
            focus={active.focus}
            className="h-full w-full object-cover select-none"
            fallback={<GalleryPhotoFallback item={active} index={index} />}
          />

          {count > 1 ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label="Previous photo"
                className="absolute left-3 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/85"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label="Next photo"
                className="absolute right-3 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/85"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>

        {/* Full Caption Footer + Image Count */}
        <div className="relative z-10 mt-3.5 flex items-center justify-between gap-3">
          <p className="min-w-0 flex-1 font-sans text-sm leading-relaxed text-muted">
            {active.caption}
          </p>

          <span
            className="shrink-0 rounded-full border px-2.5 py-1 font-sans text-xs font-medium text-muted tabular-nums"
            style={{
              borderColor: "var(--cs-divider)",
              backgroundColor: "var(--cs-control-bg)",
            }}
          >
            {index + 1} / {count}
          </span>
        </div>
      </div>
      </div>
    </>,
    document.body
  );
}
