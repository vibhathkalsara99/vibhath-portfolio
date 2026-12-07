"use client";

import * as React from "react";
import { ArrowDown, Award, GraduationCap, Sparkles } from "lucide-react";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { education, educationRoad } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import type { EducationStop, GpaTerm } from "@/types/portfolio";

type CardVisualState = "upcoming" | "active" | "passed";

/**
 * Exact horizontal centers (%) for the 3 equal-width milestone cards (grid-cols-3)
 * and their matching scroll thresholds along the horizontal track.
 */
const NODE_POSITIONS = [16.67, 50, 83.33] as const;
const NODE_THRESHOLDS = [0.17, 0.5, 0.83] as const;

export function EducationSection() {
  // Chronological left -> right order (2019 O/L -> 2022 A/L -> 2023–Present UoM)
  const stops = React.useMemo(() => [...education].reverse(), []);
  const reduced = useReducedMotion();

  const runwayRef = React.useRef<HTMLDivElement>(null);
  const hFillRef = React.useRef<HTMLSpanElement>(null);
  const hHeadRef = React.useRef<HTMLSpanElement>(null);
  const hTrackRef = React.useRef<HTMLDivElement>(null);

  const [stageIndex, setStageIndex] = React.useState(0); // 0=OL, 1=AL, 2=UoM, 3=Next Target
  const [reachedNext, setReachedNext] = React.useState(false);

  // Smooth GPU-composited scroll progress driving horizontal path + thin vertical loading bar
  React.useEffect(() => {
    const runway = runwayRef.current;
    if (!runway) return;

    let rafId = 0;
    let visible = false;
    let initialized = false;
    let current = 0;
    let lastTime = 0;
    let lastTop = Number.NaN;
    let lastMoveTime = 0;
    let lastStage = -1;
    let lastNext = false;

    const applyVisuals = (p: number) => {
      const trackWidth = hTrackRef.current?.clientWidth ?? 0;

      if (hFillRef.current) {
        hFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      if (hHeadRef.current) {
        hHeadRef.current.style.transform = `translate3d(${(p * trackWidth).toFixed(1)}px, -50%, 0)`;
        hHeadRef.current.style.opacity = Math.min(1, p * 20 + 0.35).toFixed(3);
      }

      let nextStage = 0;
      if (p >= 0.94) nextStage = 3;
      else if (p >= 0.67) nextStage = 2;
      else if (p >= 0.34) nextStage = 1;
      else nextStage = 0;

      if (nextStage !== lastStage) {
        lastStage = nextStage;
        setStageIndex(nextStage);
      }

      const nextReached = p >= 0.94;
      if (nextReached !== lastNext) {
        lastNext = nextReached;
        setReachedNext(nextReached);
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const rect = runway.getBoundingClientRect();
      const stickyOffset = 76;
      const stickyHeight = window.innerHeight - 84;
      const scrollable = Math.max(1, rect.height - stickyHeight);

      let target: number;
      if (reduced || window.innerWidth < 1024) {
        target = 1;
      } else {
        target = Math.max(
          0,
          Math.min(1, (stickyOffset - rect.top) / scrollable)
        );
      }

      const moved = Number.isNaN(lastTop) || Math.abs(rect.top - lastTop) > 0.25;
      if (moved) {
        lastTop = rect.top;
        lastMoveTime = now;
      }

      if (!initialized || reduced) {
        current = reduced ? 1 : target;
        initialized = true;
      } else {
        const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
        const alpha = 1 - Math.exp(-dt * 18);
        current += (target - current) * alpha;
        if (Math.abs(target - current) < 0.0005) current = target;
      }

      lastTime = now;
      applyVisuals(current);

      const settling = !reduced && Math.abs(target - current) >= 0.0005;
      const scrolling = !reduced && visible && now - lastMoveTime < 140;
      if (settling || scrolling) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      lastMoveTime = performance.now();
      if (!rafId) {
        lastTime = lastMoveTime;
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) wake();
      },
      { rootMargin: "260px 0px" }
    );
    io.observe(runway);

    const ro = new ResizeObserver(wake);
    ro.observe(runway);

    const onScroll = () => {
      if (visible || !initialized) wake();
    };

    wake();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchmove", onScroll, { passive: true });
    window.addEventListener("resize", wake, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchmove", onScroll);
      window.removeEventListener("resize", wake);
    };
  }, [reduced]);

  const jumpToProgress = React.useCallback((ratio: number) => {
    const runway = runwayRef.current;
    if (!runway || window.innerWidth < 1024) return;
    const rect = runway.getBoundingClientRect();
    const stickyOffset = 76;
    const stickyHeight = window.innerHeight - 84;
    const scrollable = Math.max(1, rect.height - stickyHeight);
    const runwayTopDoc = rect.top + window.scrollY;
    const targetY = Math.max(0, runwayTopDoc - stickyOffset + ratio * scrollable);

    const lenis = window.__portfolioLenis;
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 0.85 });
      return;
    }
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }, []);

  const getCardState = (idx: number): CardVisualState => {
    if (reduced) return idx === stops.length - 1 ? "active" : "passed";
    if (stageIndex === idx) return "active";
    if (stageIndex > idx) return "passed";
    return "upcoming";
  };

  return (
    <div
      ref={runwayRef}
      data-reduced={reduced ? "true" : "false"}
      className="edu-scroll-runway"
    >
      {/* ==================== DESKTOP PINNED SINGLE-VIEW: PATH ABOVE 3 CARDS (lg+) ==================== */}
      <div className="edu-scroll-sticky hidden lg:flex">
        <div className="space-y-7">
          <SectionHeading
            align="center"
            index="02"
            eyebrow="Education & Roadmap"
            title="Academic foundation & milestones."
            description="Where it started, where I am, and where I'm headed next."
          />

          {/* Main Full-Width Horizontal Roadmap Area */}
          <div>
            {/* Top Origin Endpoint Connected Directly to Path Start */}
            <div
              data-bg-clear="soft"
              className="flex items-center justify-start"
            >
              <div className="liquid-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-sans text-xs text-muted">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-accent-secondary"
                />
                <span className="font-semibold text-foreground">
                  {educationRoad.start.year}
                </span>
                <span>·</span>
                <span>{educationRoad.start.place}</span>
              </div>
            </div>

            {/* Vertical Connector Dropping From 2014 Pill Into Start of Horizontal Track */}
            <div className="relative h-5">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 -bottom-[18px] left-[18px] w-[2px] -translate-x-1/2"
                style={{
                  backgroundColor: "var(--cs-accent-secondary)",
                  boxShadow: "0 0 10px rgba(56, 189, 248, 0.45)",
                }}
              />
            </div>

            {/* Horizontal Scroll-Filling Connected Path */}
            <div className="relative flex h-9 items-center">
              {/* Origin Junction Anchor Dot */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-[18px] z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-accent-secondary"
                style={{
                  boxShadow: "0 0 10px rgba(56, 189, 248, 0.7)",
                }}
              />

              <div
                ref={hTrackRef}
                aria-hidden="true"
                className="pointer-events-none absolute right-0 left-[18px] h-[3px] rounded-full"
                style={{ backgroundColor: "var(--cs-divider)" }}
              >
                <span
                  ref={hFillRef}
                  className="block h-full w-full origin-left rounded-full will-change-transform"
                  style={{
                    background:
                      "linear-gradient(90deg, var(--cs-accent-secondary) 0%, var(--cs-accent) 100%)",
                    transform: "scaleX(0)",
                    boxShadow: "0 0 14px rgba(251, 146, 60, 0.5)",
                  }}
                />
                <span
                  ref={hHeadRef}
                  className="absolute top-1/2 left-0 -ml-[7px] h-3.5 w-3.5 rounded-full border-2 border-white will-change-transform"
                  style={{
                    backgroundColor: "var(--cs-accent)",
                    boxShadow: "0 0 16px rgba(251, 146, 60, 0.9)",
                    transform: "translate3d(0px, -50%, 0)",
                    opacity: 0.35,
                  }}
                />
              </div>

              {/* Highlighted Clickable Year Nodes Directly Above Each Card */}
              {stops.map((stop, i) => {
                const state = getCardState(i);
                const isCurrent = state === "active";
                const isLit = isCurrent || state === "passed";
                const label = stop.current
                  ? stop.years.replace(" – Present", "–Now")
                  : stop.year;

                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => jumpToProgress(NODE_THRESHOLDS[i])}
                    className="absolute top-1/2 z-10 cursor-pointer rounded-full px-3.5 py-1 font-sans text-xs font-semibold whitespace-nowrap tabular-nums transition-all duration-300"
                    style={{
                      left: `${NODE_POSITIONS[i]}%`,
                      backgroundColor: isCurrent
                        ? "var(--cs-accent)"
                        : "var(--cs-bg)",
                      color: isCurrent
                        ? "#FFFFFF"
                        : isLit
                          ? "var(--cs-accent)"
                          : "var(--cs-muted)",
                      border: isLit
                        ? "1.5px solid var(--cs-accent)"
                        : "1px solid var(--cs-glass-border)",
                      boxShadow: isCurrent
                        ? "0 0 18px rgba(251, 146, 60, 0.65)"
                        : "none",
                      transform: isCurrent
                        ? "translate(-50%, -50%) scale(1.08)"
                        : "translate(-50%, -50%) scale(1)",
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Vertical Drop Connectors from Year Nodes into the 3 Cards */}
            <div className="grid grid-cols-3 gap-5">
              {stops.map((stop, i) => {
                const state = getCardState(i);
                const lit = state === "active" || state === "passed";
                return (
                  <div key={stop.id} className="flex justify-center">
                    <span
                      aria-hidden="true"
                      className="h-6 w-[2px] transition-colors duration-300"
                      style={{
                        backgroundColor: lit
                          ? "var(--cs-accent)"
                          : "var(--cs-divider)",
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* All 3 Milestone Cards Side-by-Side in One Clean Row */}
            <div className="grid grid-cols-3 items-stretch gap-5">
              {stops.map((stop, i) => (
                <div
                  key={stop.id}
                  onClick={() => jumpToProgress(NODE_THRESHOLDS[i])}
                  className="flex cursor-pointer"
                >
                  <MilestoneCard stop={stop} state={getCardState(i)} />
                </div>
              ))}
            </div>

            {/* Centered Next Target Pill Below Milestone Cards */}
            <div
              data-bg-clear="soft"
              className="mt-7 flex items-center justify-center"
            >
              <button
                type="button"
                onClick={() => jumpToProgress(1)}
                className="liquid-glass inline-flex cursor-pointer items-center gap-3.5 rounded-full px-6 py-3 pl-4 transition-all duration-300 hover:scale-[1.02]"
                style={
                  reachedNext
                    ? {
                      borderColor: "var(--cs-pill-border)",
                      boxShadow: "0 0 24px rgba(251, 146, 60, 0.38)",
                    }
                    : undefined
                }
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-white shadow-sm"
                  style={{ background: "var(--cs-btn-primary)" }}
                  aria-hidden="true"
                >
                  <ArrowDown className="h-3.5 w-3.5" strokeWidth={2.5} />
                </span>
                <span className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                  Next Target
                </span>
                <span className="font-heading text-base font-semibold text-foreground">
                  {educationRoad.next}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== MOBILE / TABLET CENTER-TO-CENTER SCROLL ROADMAP (< lg) ==================== */}
      <MobileEducationRoadmap stops={stops} reduced={reduced} />
    </div>
  );
}

interface MobileEducationRoadmapProps {
  stops: EducationStop[];
  reduced: boolean;
}

/**
 * Mobile-only (< lg) vertical roadmap that keeps MilestoneCards clean while
 * connecting Origin -> Milestones -> Next Target point-to-point along their
 * exact horizontal center with scroll-driven animated connector lines.
 */
function MobileEducationRoadmap({
  stops,
  reduced,
}: MobileEducationRoadmapProps) {
  const segmentCount = stops.length + 1; // Origin->M0, M0->M1, M1->M2, M2->NextTarget
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const segRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const fillRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const headRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const topDotRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const bottomDotRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [litSegments, setLitSegments] = React.useState<boolean[]>(() =>
    Array.from({ length: segmentCount }, () => false)
  );

  React.useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    let rafId = 0;
    let visible = false;
    let initialized = false;
    let lastTime = 0;
    let lastScrollY = Number.NaN;
    let lastMoveTime = 0;
    const current: number[] = Array.from({ length: segmentCount }, () =>
      reduced ? 1 : 0
    );
    const prevLit = Array.from({ length: segmentCount }, () => reduced);

    const applySegment = (i: number, p: number) => {
      const seg = segRefs.current[i];
      const fill = fillRefs.current[i];
      const head = headRefs.current[i];
      const topDot = topDotRefs.current[i];
      const bottomDot = bottomDotRefs.current[i];
      const h = seg?.clientHeight ?? 48;

      if (fill) {
        fill.style.transform = `scaleY(${p.toFixed(4)})`;
      }
      if (head) {
        head.style.transform = `translate3d(-50%, ${(p * h).toFixed(1)}px, 0)`;
        head.style.opacity =
          p > 0.03 && p < 0.98 ? "1" : p >= 0.98 ? "0" : "0";
      }
      if (topDot) {
        const activeTop = p > 0.04;
        topDot.style.backgroundColor = activeTop
          ? i === 0
            ? "var(--cs-accent-secondary)"
            : "var(--cs-accent)"
          : "var(--cs-bg)";
        topDot.style.borderColor = activeTop
          ? i === 0
            ? "var(--cs-accent-secondary)"
            : "var(--cs-accent)"
          : "var(--cs-divider)";
        topDot.style.boxShadow = activeTop
          ? i === 0
            ? "0 0 10px rgba(56, 189, 248, 0.7)"
            : "0 0 10px rgba(251, 146, 60, 0.75)"
          : "none";
      }
      if (bottomDot) {
        const activeBottom = p >= 0.95;
        bottomDot.style.backgroundColor = activeBottom
          ? "var(--cs-accent)"
          : "var(--cs-bg)";
        bottomDot.style.borderColor = activeBottom
          ? "var(--cs-accent)"
          : "var(--cs-divider)";
        bottomDot.style.boxShadow = activeBottom
          ? "0 0 12px rgba(251, 146, 60, 0.8)"
          : "none";
      }
    };

    const tick = (now: number) => {
      rafId = 0;

      // Only animate on mobile/tablet (< lg)
      if (window.innerWidth >= 1024) return;

      const vh = window.innerHeight || 800;
      const startY = vh * 0.84;
      const endY = vh * 0.48;
      const span = Math.max(1, startY - endY);

      const moved =
        Number.isNaN(lastScrollY) || Math.abs(window.scrollY - lastScrollY) > 0.5;
      if (moved) {
        lastScrollY = window.scrollY;
        lastMoveTime = now;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      const alpha = 1 - Math.exp(-dt * 16);
      let anySettling = false;
      let litChanged = false;

      for (let i = 0; i < segmentCount; i += 1) {
        const seg = segRefs.current[i];
        let target = reduced ? 1 : 0;
        if (!reduced && seg) {
          const rect = seg.getBoundingClientRect();
          const midY = rect.top + rect.height * 0.5;
          target = Math.max(0, Math.min(1, (startY - midY) / span));
        }

        if (!initialized || reduced) {
          current[i] = target;
        } else {
          current[i] += (target - current[i]) * alpha;
          if (Math.abs(target - current[i]) < 0.001) {
            current[i] = target;
          } else {
            anySettling = true;
          }
        }

        applySegment(i, current[i]);

        const isLit = current[i] >= 0.92;
        if (isLit !== prevLit[i]) {
          prevLit[i] = isLit;
          litChanged = true;
        }
      }

      initialized = true;
      lastTime = now;

      if (litChanged) {
        setLitSegments([...prevLit]);
      }

      const scrolling = !reduced && visible && now - lastMoveTime < 140;
      if (anySettling || scrolling) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (window.innerWidth >= 1024) return;
      lastMoveTime = performance.now();
      if (!rafId) {
        lastTime = lastMoveTime;
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) wake();
      },
      { rootMargin: "220px 0px" }
    );
    io.observe(wrapper);

    const ro = new ResizeObserver(wake);
    ro.observe(wrapper);

    const onScroll = () => {
      if (visible || !initialized) wake();
    };

    wake();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchmove", onScroll, { passive: true });
    window.addEventListener("resize", wake, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchmove", onScroll);
      window.removeEventListener("resize", wake);
    };
  }, [reduced, segmentCount]);

  const renderConnector = (segIdx: number) => (
    <div
      ref={(el) => {
        segRefs.current[segIdx] = el;
      }}
      aria-hidden="true"
      className="relative mx-auto h-12 w-6"
    >
      {/* Base Track from Exact Bottom-Center of Upper Element to Top-Center of Lower Element */}
      <span
        className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-[2.5px] -translate-x-1/2 rounded-full"
        style={{ backgroundColor: "var(--cs-divider)" }}
      />

      {/* Scroll-Driven Animated Copper-Sky Gradient Fill */}
      <span
        ref={(el) => {
          fillRefs.current[segIdx] = el;
        }}
        className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-[2.5px] -translate-x-1/2 origin-top rounded-full will-change-transform"
        style={{
          background:
            segIdx === 0
              ? "linear-gradient(180deg, var(--cs-accent-secondary) 0%, var(--cs-accent) 100%)"
              : "linear-gradient(180deg, var(--cs-accent) 0%, var(--cs-accent-secondary) 52%, var(--cs-accent) 100%)",
          transform: reduced ? "scaleY(1)" : "scaleY(0)",
          boxShadow: "0 0 12px rgba(251, 146, 60, 0.48)",
        }}
      />

      {/* Travelling Glow Head Dot While Filling */}
      <span
        ref={(el) => {
          headRefs.current[segIdx] = el;
        }}
        className="pointer-events-none absolute top-0 left-1/2 z-20 -mt-[5px] h-2.5 w-2.5 rounded-full border border-white will-change-transform"
        style={{
          backgroundColor: "var(--cs-accent)",
          boxShadow: "0 0 14px rgba(251, 146, 60, 0.9)",
          transform: "translate3d(-50%, 0px, 0)",
          opacity: 0,
        }}
      />

      {/* Top Center Point Anchor (touches exact bottom-center of previous card/pill) */}
      <span
        ref={(el) => {
          topDotRefs.current[segIdx] = el;
        }}
        className="pointer-events-none absolute -top-[4px] left-1/2 z-10 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 transition-colors duration-200"
        style={{
          backgroundColor: reduced
            ? segIdx === 0
              ? "var(--cs-accent-secondary)"
              : "var(--cs-accent)"
            : "var(--cs-bg)",
          borderColor: reduced
            ? segIdx === 0
              ? "var(--cs-accent-secondary)"
              : "var(--cs-accent)"
            : "var(--cs-divider)",
        }}
      />

      {/* Bottom Center Point Anchor (touches exact top-center of next card/pill) */}
      <span
        ref={(el) => {
          bottomDotRefs.current[segIdx] = el;
        }}
        className="pointer-events-none absolute -bottom-[4px] left-1/2 z-10 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 transition-colors duration-200"
        style={{
          backgroundColor: reduced ? "var(--cs-accent)" : "var(--cs-bg)",
          borderColor: reduced ? "var(--cs-accent)" : "var(--cs-divider)",
        }}
      />
    </div>
  );

  const reachedNextMobile = reduced || Boolean(litSegments[stops.length]);

  return (
    <div ref={wrapperRef} className="space-y-8 lg:hidden">
      <MotionReveal>
        <SectionHeading
          align="center"
          index="02"
          eyebrow="Education & Roadmap"
          title="Academic foundation & milestones."
          description="A chronological look at my engineering journey from school foundations to University of Moratuwa."
        />
      </MotionReveal>

      <div className="flex flex-col items-center">
        {/* Origin Pill (Centered) */}
        <div className="relative z-10 flex justify-center">
          <div className="liquid-glass inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl px-4 py-2 text-center font-sans text-xs text-muted sm:rounded-full sm:py-1.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-accent-secondary" />
            <span className="font-semibold text-foreground">
              {educationRoad.start.year}
            </span>
            <span>·</span>
            <span>{educationRoad.start.place}</span>
          </div>
        </div>

        {/* Center-to-Center Connected Milestones */}
        <ol className="flex w-full flex-col items-center">
          {stops.map((stop, idx) => (
            <li key={stop.id} className="w-full">
              {renderConnector(idx)}
              <div className="relative z-10 translate-y-1">
                <MilestoneCard stop={stop} state="active" />
              </div>
            </li>
          ))}
        </ol>

        {/* Final Connector into Next Target Pill */}
        {renderConnector(stops.length)}

        {/* Next Target Pill (Centered) */}
        <div className="relative z-10 flex justify-center">
          <div
            className="liquid-glass inline-flex max-w-full flex-wrap items-center justify-center gap-2.5 rounded-2xl px-4 py-2.5 text-center transition-all duration-300 sm:rounded-full sm:px-5 sm:pl-3.5"
            style={
              reachedNextMobile
                ? {
                    borderColor: "var(--cs-pill-border)",
                    boxShadow: "0 0 24px rgba(251, 146, 60, 0.34)",
                  }
                : undefined
            }
          >
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"
              style={{ background: "var(--cs-btn-primary)" }}
              aria-hidden="true"
            >
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-accent sm:text-xs">
              Next Target
            </span>
            <span className="font-heading text-sm font-semibold text-foreground sm:text-base">
              {educationRoad.next}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MilestoneCardProps {
  stop: EducationStop;
  state: CardVisualState;
}

function MilestoneCard({ stop, state }: MilestoneCardProps) {
  const isCurrent = state === "active";
  const isLit = isCurrent || state === "passed";
  // Proportionally scale user's configured logo size cleanly for the 3-card row
  const scaledLogoSize = Math.max(
    48,
    Math.min(68, Math.round((stop.logo?.size ?? 84) * 0.62))
  );

  return (
    <LiquidCard
      interactive={false}
      className="flex w-full flex-col justify-between p-4 transition-all duration-300 sm:p-5"
      style={{
        opacity: isCurrent ? 1 : state === "passed" ? 0.88 : 0.48,
        transform: isCurrent ? "translateY(-4px)" : "translateY(0px)",
        borderColor: isCurrent
          ? "var(--cs-pill-border)"
          : isLit
            ? "var(--cs-glass-border)"
            : "var(--cs-divider)",
        boxShadow: isCurrent
          ? "0 14px 32px -14px rgba(234, 88, 12, 0.34), var(--cs-shadow)"
          : undefined,
      }}
    >
      <div className="space-y-3.5">
        {/* Header: Badges + School Info on Left, Scaled Institution Logo on Right */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="rounded-lg px-2 py-0.5 font-sans text-[11px] font-medium uppercase tracking-wider"
                style={{
                  backgroundColor: "var(--cs-tag-bg)",
                  color: "var(--cs-tag-text)",
                }}
              >
                {stop.level}
              </span>

              {stop.current ? (
                <span
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-sans text-[11px] font-semibold uppercase tracking-wider"
                  style={{
                    backgroundColor: "var(--cs-pill-bg)",
                    color: "var(--cs-pill-text)",
                  }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                  Now
                </span>
              ) : null}

              <span className="font-sans text-xs text-muted lg:hidden">
                {stop.years}
              </span>
            </div>

            <div className="space-y-0.5">
              <h3 className="font-heading text-lg leading-snug font-semibold text-foreground">
                {stop.school}
              </h3>
              <p className="font-sans text-xs text-muted sm:text-[13px]">
                {stop.qualification}
              </p>
              {stop.status ? (
                <p className="font-sans text-xs font-medium text-accent-secondary">
                  {stop.status}
                </p>
              ) : null}
            </div>
          </div>

          <div
            className="flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border p-1.5"
            style={{
              width: scaledLogoSize,
              height: scaledLogoSize,
              borderColor: "var(--cs-glass-border)",
              backgroundColor: "var(--cs-control-bg)",
            }}
          >
            <SafeImage
              src={stop.logo?.src}
              alt={stop.logo?.alt ?? `${stop.school} logo`}
              width={stop.logo?.width ?? 120}
              height={stop.logo?.height ?? 120}
              className="h-full w-full object-contain"
              fallback={
                stop.current ? (
                  <GraduationCap
                    className="h-5 w-5 text-accent"
                    aria-hidden="true"
                  />
                ) : (
                  <Award
                    className="h-5 w-5 text-accent-secondary"
                    aria-hidden="true"
                  />
                )
              }
            />
          </div>
        </div>

        {/* Headline Result Callout */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5"
          style={{
            borderColor: "var(--cs-divider)",
            backgroundColor: "var(--cs-control-bg)",
          }}
        >
          <div className="flex items-baseline gap-2">
            <span className="font-heading text-2xl font-semibold text-accent tabular-nums">
              {stop.headline.value}
            </span>
            <span className="font-sans text-xs font-medium uppercase tracking-wider text-muted">
              {stop.headline.label}
            </span>
          </div>

          {stop.highlight ? (
            <span className="inline-flex items-center gap-1 font-sans text-xs text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              {stop.highlight}
            </span>
          ) : null}
        </div>

        {/* Subject / Achievement Chips */}
        {stop.results.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {stop.results.map((item) => (
              <span
                key={item}
                className="rounded-lg border px-2.5 py-1 font-sans text-xs text-foreground"
                style={{
                  borderColor: "var(--cs-divider)",
                  backgroundColor: "var(--cs-control-bg)",
                }}
              >
                {item}
              </span>
            ))}
          </div>
        ) : null}

        {/* Semester GPA Progression Strip */}
        {stop.gpaPath && stop.gpaPath.length > 0 ? (
          <CompactGpaProgressionBar terms={stop.gpaPath} />
        ) : null}
      </div>
    </LiquidCard>
  );
}

function CompactGpaProgressionBar({ terms }: { terms: GpaTerm[] }) {
  const hasDeansList = terms.some((t) => t.deansList);

  return (
    <div
      className="space-y-2 border-t pt-3"
      style={{ borderColor: "var(--cs-divider)" }}
    >
      <div className="flex items-center justify-between gap-2 font-sans text-[11px] font-medium uppercase tracking-wider">
        <span className="text-muted">Semester Progression</span>
        {hasDeansList ? (
          <span className="inline-flex items-center gap-1 text-accent">
            <span aria-hidden="true">★</span>
            <span>Dean&apos;s List</span>
          </span>
        ) : null}
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {terms.map((t) => {
          const isRunning = t.value === null;
          return (
            <div
              key={t.term}
              className={cn(
                "flex flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-center",
                t.deansList
                  ? "border-accent/45"
                  : isRunning
                    ? "border-dashed border-accent-secondary/40"
                    : "border-[var(--cs-divider)]"
              )}
              style={{
                backgroundColor: t.deansList
                  ? "var(--cs-pill-bg)"
                  : "var(--cs-control-bg)",
              }}
            >
              <span className="font-sans text-[11px] leading-none text-muted">
                {t.term}
                {t.deansList ? (
                  <span className="ml-0.5 text-accent" aria-label="Dean's List">
                    ★
                  </span>
                ) : null}
              </span>
              <span
                className={cn(
                  "mt-1 font-heading text-xs font-semibold leading-none tabular-nums",
                  isRunning
                    ? "text-accent-secondary"
                    : t.deansList
                      ? "text-accent"
                      : "text-foreground"
                )}
              >
                {t.value === null ? "Live" : t.value.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
