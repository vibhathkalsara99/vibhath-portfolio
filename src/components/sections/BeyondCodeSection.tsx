"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  X,
} from "lucide-react";
import { LiquidCard } from "@/components/ui/LiquidCard";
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
  "Competitions",
  "Exhibitions & Tech",
  "Community & Leadership",
  "Creative & Life",
];

const CARD_GAP = 20; // matches gap-5
const DRIFT_PX_PER_SEC = 34; // calm, readable slow marquee pace
const emptySubscribe = () => () => {};

export function BeyondCodeSection() {
  const [activeCategory, setActiveCategory] =
    React.useState<GalleryFilter>("All");
  const [popupIndex, setPopupIndex] = React.useState<number | null>(null);
  const [isHovered, setIsHovered] = React.useState(false);
  const [manualPaused, setManualPaused] = React.useState(false);

  const sectionRef = React.useRef<HTMLDivElement>(null);
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const firstSetRef = React.useRef<HTMLDivElement>(null);

  const offsetRef = React.useRef(0);
  const hoveredRef = React.useRef(false);
  const pausedRef = React.useRef(false);
  const popupOpenRef = React.useRef(false);
  const draggingRef = React.useRef(false);
  const didDragRef = React.useRef(false);
  const dragStartXRef = React.useRef(0);
  const dragStartOffsetRef = React.useRef(0);

  const reduced = useReducedMotion();

  const filtered = React.useMemo(() => {
    if (activeCategory === "All") return beyondGallery;
    return beyondGallery.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const counts = React.useMemo(() => {
    const map: Record<GalleryFilter, number> = {
      All: beyondGallery.length,
      Competitions: 0,
      "Exhibitions & Tech": 0,
      "Community & Leadership": 0,
      "Creative & Life": 0,
    };
    for (const item of beyondGallery) {
      map[item.category] += 1;
    }
    return map;
  }, []);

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

  // Reset marquee offset smoothly whenever category changes
  React.useEffect(() => {
    offsetRef.current = 0;
    if (trackRef.current) {
      trackRef.current.style.transform = "translate3d(0px, 0, 0)";
    }
  }, [activeCategory]);

  // Continuous 60fps flat slow-moving marquee (pauses on hover, drag, popup, or offscreen)
  React.useEffect(() => {
    const sectionEl = sectionRef.current;
    const trackEl = trackRef.current;
    if (!sectionEl || !trackEl || reduced || filtered.length === 0) return;

    let rafId = 0;
    let visible = false;
    let lastTime = 0;

    const wrapOffset = (val: number, loopWidth: number) => {
      if (loopWidth <= 0) return 0;
      let next = val % loopWidth;
      if (next < 0) next += loopWidth;
      return next;
    };

    const step = (now: number) => {
      rafId = 0;
      if (!visible) return;

      const dt = lastTime > 0 ? Math.min(0.05, (now - lastTime) / 1000) : 0;
      lastTime = now;

      const loopWidth = (firstSetRef.current?.offsetWidth ?? 0) + CARD_GAP;

      if (
        !hoveredRef.current &&
        !pausedRef.current &&
        !popupOpenRef.current &&
        !draggingRef.current &&
        loopWidth > CARD_GAP
      ) {
        offsetRef.current = wrapOffset(
          offsetRef.current + DRIFT_PX_PER_SEC * dt,
          loopWidth
        );
        trackEl.style.transform = `translate3d(-${offsetRef.current.toFixed(2)}px, 0, 0)`;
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

  // Pointer drag support on desktop & touch (pauses smoothly while dragging)
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.button !== 0) return;
    draggingRef.current = true;
    didDragRef.current = false;
    dragStartXRef.current = event.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !trackRef.current) return;
    const dx = event.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) didDragRef.current = true;

    const loopWidth = (firstSetRef.current?.offsetWidth ?? 0) + CARD_GAP;
    if (loopWidth <= CARD_GAP) return;

    let next = (dragStartOffsetRef.current - dx) % loopWidth;
    if (next < 0) next += loopWidth;
    offsetRef.current = next;
    trackRef.current.style.transform = `translate3d(-${next.toFixed(2)}px, 0, 0)`;
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const nudgeTrack = (dir: -1 | 1) => {
    if (reduced) {
      viewportRef.current?.scrollBy({ left: dir * 340, behavior: "auto" });
      return;
    }
    const loopWidth = (firstSetRef.current?.offsetWidth ?? 0) + CARD_GAP;
    if (loopWidth <= CARD_GAP || !trackRef.current) return;
    let next = (offsetRef.current + dir * 340) % loopWidth;
    if (next < 0) next += loopWidth;
    offsetRef.current = next;
    trackRef.current.style.transform = `translate3d(-${next.toFixed(2)}px, 0, 0)`;
  };

  const handleCardClick = (itemIndex: number) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    setPopupIndex(itemIndex);
  };

  const isMovementPaused = isHovered || manualPaused || popupIndex !== null;
  const cloneCopies = reduced
    ? 0
    : Math.max(1, Math.ceil(5 / Math.max(1, filtered.length)));

  return (
    <div ref={sectionRef} className="space-y-8 sm:space-y-10">
      <MotionReveal>
        <SectionHeading
          align="center"
          index="07"
          eyebrow="Beyond Code"
          title="Moments outside the IDE."
          description="Competitions, exhibitions, mentoring, and life beyond the terminal—hover to pause, click any card to view."
        />
      </MotionReveal>

      {/* Category Filter Pills + Play/Pause & Nudge Controls */}
      <div
        data-bg-clear="soft"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div
          role="tablist"
          aria-label="Filter gallery by category"
          className="flex flex-wrap items-center gap-2"
        >
          {GALLERY_FILTERS.filter(
            (cat) => cat === "All" || counts[cat] > 0
          ).map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "relative cursor-pointer rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium transition-colors sm:text-[13px]",
                  active
                    ? "border-accent/50 text-foreground"
                    : "border-[var(--cs-glass-border)] bg-[var(--cs-glass-bg)] text-muted hover:text-foreground"
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="beyond-filter-pill"
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 34,
                    }}
                    className="absolute inset-0 -z-10 rounded-full"
                    style={{ backgroundColor: "var(--cs-pill-bg)" }}
                  />
                ) : null}
                <span>{cat}</span>
                <span
                  className={cn(
                    "ml-1.5 tabular-nums",
                    active ? "text-accent" : "opacity-70"
                  )}
                >
                  {counts[cat]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Motion Controls */}
        <div className="flex items-center gap-2">
          {!reduced ? (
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
          ) : null}

          <button
            type="button"
            onClick={() => nudgeTrack(-1)}
            aria-label="Scroll gallery left"
            className="liquid-glass liquid-glass-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => nudgeTrack(1)}
            aria-label="Scroll gallery right"
            className="liquid-glass liquid-glass-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ==================== FLAT CONTINUOUS SLOW-MOVING GALLERY ==================== */}
      <div
        ref={viewportRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsHovered(true)}
        onBlurCapture={() => setIsHovered(false)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={cn(
          "relative -mx-1 py-3 select-none",
          reduced
            ? "no-scrollbar overflow-x-auto px-1"
            : "cursor-grab overflow-hidden active:cursor-grabbing"
        )}
        style={
          reduced
            ? undefined
            : {
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
              }
        }
      >
        <div
          ref={trackRef}
          className="flex w-max items-stretch gap-5 will-change-transform"
        >
          {/* Primary Card Set */}
          <div ref={firstSetRef} className="flex shrink-0 items-stretch gap-5">
            {filtered.map((item, idx) => (
              <GalleryMarqueeCard
                key={item.id}
                item={item}
                index={idx}
                onOpen={() => handleCardClick(idx)}
              />
            ))}
          </div>

          {/* Seamless Cloned Sets for Continuous Infinite Loop (fills wide screens even with 1–2 filtered items) */}
          {Array.from({ length: cloneCopies }).map((_, copyIdx) => (
            <div
              key={`clone-set-${copyIdx}`}
              aria-hidden="true"
              className="flex shrink-0 items-stretch gap-5"
            >
              {filtered.map((item, idx) => (
                <GalleryMarqueeCard
                  key={`clone-${copyIdx}-${item.id}`}
                  item={item}
                  index={idx}
                  isClone
                  onOpen={() => handleCardClick(idx)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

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
    <LiquidCard className="group flex w-[292px] shrink-0 flex-col justify-between p-4 sm:w-[332px] sm:p-4">
      <div className="space-y-4">
        {/* Clickable 5:4 Tall Editorial Photo Frame */}
        <button
          type="button"
          tabIndex={isClone ? -1 : 0}
          onClick={onOpen}
          onContextMenu={(e) => e.preventDefault()}
          aria-label={`View photo: ${item.title}`}
          className="relative aspect-[5/4] w-full cursor-pointer overflow-hidden rounded-2xl border text-left select-none"
          style={{
            borderColor: "var(--cs-glass-border)",
            backgroundColor: "var(--cs-control-bg)",
          }}
        >
          <SafeImage
            src={item.src}
            alt={item.alt ?? item.title}
            width={1200}
            height={750}
            className="h-full w-full object-cover transition-transform duration-500 select-none group-hover:scale-[1.04]"
            style={item.focus ? { objectPosition: item.focus } : undefined}
            fallback={<GalleryPhotoFallback item={item} index={index} />}
          />

          {/* Top-Left Category Pill */}
          <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 font-sans text-[11px] font-medium text-white backdrop-blur-md">
            {item.category}
          </span>

          {/* Bottom-Right Expand Indicator */}
          <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/65 px-2.5 py-1 font-sans text-xs font-medium text-white opacity-85 backdrop-blur-md transition group-hover:scale-105 group-hover:opacity-100">
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
            <span>view</span>
          </span>
        </button>

        {/* Short Text Content */}
        <div className="space-y-1 px-0.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate font-heading text-base font-semibold text-foreground">
              {item.title}
            </h3>
            <span className="shrink-0 font-sans text-xs font-semibold text-accent tabular-nums">
              {item.year}
            </span>
          </div>
          <p className="truncate font-sans text-xs font-medium text-accent-secondary">
            {item.org}
          </p>
          <p className="line-clamp-2 font-sans text-xs leading-relaxed text-muted sm:text-[13px]">
            {item.caption}
          </p>
        </div>
      </div>
    </LiquidCard>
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

  const count = items.length;
  const step = React.useCallback(
    (delta: -1 | 1) => {
      if (count <= 1) return;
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

  const swipe = useSwipe({
    onSwipeLeft: () => step(1),
    onSwipeRight: () => step(-1),
  });

  if (!isClient || count === 0) return null;

  const active = items[index];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${active.title} photo viewer`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-md sm:p-6"
      onClick={onClose}
      onContextMenu={(e) => e.preventDefault()}
      {...swipe}
    >
      <div
        className="liquid-glass relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl p-4 sm:p-6"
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
                {active.year} · {index + 1} / {count}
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
          className="relative z-10 flex aspect-[16/10] w-full flex-1 items-center justify-center overflow-hidden rounded-2xl border bg-black/35 select-none"
          style={{ borderColor: "var(--cs-divider)" }}
        >
          <SafeImage
            src={active.src}
            alt={active.alt ?? active.title}
            width={1600}
            height={1000}
            className="max-h-[64vh] h-full w-full object-contain select-none"
            style={active.focus ? { objectPosition: active.focus } : undefined}
            fallback={<GalleryPhotoFallback item={active} index={index} />}
          />

          {count > 1 ? (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous photo"
                className="absolute left-3 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/80"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next photo"
                className="absolute right-3 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/80"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>

        {/* Full Caption Footer */}
        <p className="relative z-10 mt-3.5 font-sans text-sm leading-relaxed text-muted">
          {active.caption}
        </p>
      </div>
    </div>,
    document.body
  );
}
