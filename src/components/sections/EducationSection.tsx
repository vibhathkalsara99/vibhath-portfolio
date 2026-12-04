"use client";

import * as React from "react";
import { Award, Compass, GraduationCap, Sparkles } from "lucide-react";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { education, educationRoad } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import type { EducationStop, GpaTerm } from "@/types/portfolio";

export function EducationSection() {
  const trackWrapRef = React.useRef<HTMLDivElement>(null);
  const litRailRef = React.useRef<HTMLSpanElement>(null);
  const headDotRef = React.useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  // Smooth GPU-composited scroll progress along the vertical copper spine
  React.useEffect(() => {
    const wrapEl = trackWrapRef.current;
    const railEl = litRailRef.current;
    const headEl = headDotRef.current;
    if (!wrapEl || !railEl || !headEl) return;

    let rafId = 0;
    let visible = false;
    let initialized = false;
    let current = 0;
    let lastTime = 0;
    let lastTop = Number.NaN;
    let lastHeight = 0;
    let lastMoveTime = 0;

    const applyProgress = (progress: number, height: number) => {
      railEl.style.transform = `scaleY(${progress.toFixed(4)})`;
      headEl.style.transform = `translate3d(-50%, ${(progress * height).toFixed(1)}px, 0)`;
      headEl.style.opacity = Math.min(1, progress * 16).toFixed(3);
    };

    const tick = (now: number) => {
      rafId = 0;
      const rect = wrapEl.getBoundingClientRect();
      const height = rect.height;
      if (height <= 0) return;

      const reach = window.innerHeight * 0.62 - rect.top;
      const target = Math.max(0, Math.min(1, reach / height));

      const moved =
        Number.isNaN(lastTop) ||
        Math.abs(rect.top - lastTop) > 0.25 ||
        Math.abs(height - lastHeight) > 0.5;
      if (moved) {
        lastTop = rect.top;
        lastHeight = height;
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
      applyProgress(current, height);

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
      { rootMargin: "240px 0px" }
    );
    io.observe(wrapEl);

    const ro = new ResizeObserver(() => {
      lastHeight = 0;
      wake();
    });
    ro.observe(wrapEl);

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

  return (
    <div className="space-y-10 sm:space-y-14">
      <MotionReveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            index="02"
            eyebrow="Education & Roadmap"
            title="Academic foundation & milestones."
            description="A chronological look at my engineering journey—newest milestones at the top, lighting up as you scroll down the road."
          />
          <span
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-xs"
            style={{
              backgroundColor: "var(--cs-tag-bg)",
              color: "var(--cs-tag-text)",
            }}
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{education.length} MILESTONES</span>
          </span>
        </div>
      </MotionReveal>

      {/* Road Map Container */}
      <div className="relative">
        {/* Top Destination Beacon ("Next" Sign) */}
        <MotionReveal className="mb-8 flex md:justify-center">
          <div className="liquid-glass inline-flex items-center gap-3 rounded-full px-4 py-2 pl-3">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm"
              style={{ background: "var(--cs-btn-primary)" }}
              aria-hidden="true"
            >
              ↑
            </span>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                Next Target
              </span>
              <span className="font-heading text-sm font-semibold text-foreground">
                {educationRoad.next}
              </span>
            </div>
          </div>
        </MotionReveal>

        {/* Scroll-Lit Vertical Spine + Milestone Stops */}
        <div ref={trackWrapRef} className="relative py-2">
          {/* Base Unlit Rail (left on mobile, center on md+) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-5 w-[2px] -translate-x-1/2 md:left-1/2"
            style={{ backgroundColor: "var(--cs-divider)" }}
          >
            {/* Copper-to-Steel Illuminated Rail */}
            <span
              ref={litRailRef}
              className="block h-full w-full origin-top will-change-transform"
              style={{
                background:
                  "linear-gradient(180deg, var(--cs-accent) 0%, var(--cs-accent-secondary) 100%)",
                transform: "scaleY(0)",
                boxShadow: "0 0 14px rgba(251, 146, 60, 0.45)",
              }}
            />

            {/* Traveling Beacon Dot */}
            <span
              ref={headDotRef}
              className="absolute top-0 left-1/2 h-3.5 w-3.5 rounded-full border-2 border-white will-change-transform"
              style={{
                backgroundColor: "var(--cs-accent)",
                boxShadow: "0 0 18px rgba(251, 146, 60, 0.85)",
                opacity: 0,
                transform: "translate3d(-50%, 0px, 0)",
              }}
            />
          </div>

          {/* Education Stop Cards */}
          <ol className="relative space-y-8 sm:space-y-12">
            {education.map((stop, idx) => {
              const isLeftOnDesktop = idx % 2 === 0;
              return (
                <EducationStopRow
                  key={stop.id}
                  stop={stop}
                  isLeftOnDesktop={isLeftOnDesktop}
                  index={idx}
                />
              );
            })}
          </ol>
        </div>

        {/* Bottom Origin Marker */}
        <MotionReveal className="mt-8 flex md:justify-center">
          <div className="liquid-glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 font-mono text-xs text-muted">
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
        </MotionReveal>
      </div>
    </div>
  );
}

interface EducationStopRowProps {
  stop: EducationStop;
  isLeftOnDesktop: boolean;
  index: number;
}

function EducationStopRow({
  stop,
  isLeftOnDesktop,
  index,
}: EducationStopRowProps) {
  return (
    <li className="relative grid grid-cols-1 items-start md:grid-cols-2 md:gap-12">
      {/* Center / Left Spine Node Dot */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-7 left-5 z-20 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full border-2 md:left-1/2",
          stop.current
            ? "border-accent bg-background shadow-[0_0_16px_rgba(251,146,60,0.65)]"
            : "border-accent-secondary bg-background"
        )}
      >
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            stop.current ? "bg-accent animate-pulse" : "bg-accent-secondary"
          )}
        />
      </span>

      {/* Desktop Opposite-Side Year Landmark */}
      <div
        className={cn(
          "hidden pt-5 md:flex md:flex-col",
          isLeftOnDesktop
            ? "md:order-2 md:items-start md:pl-2"
            : "md:order-1 md:items-end md:pr-2"
        )}
      >
        <span className="font-heading text-3xl font-semibold tracking-[-0.03em] text-foreground/25 select-none lg:text-4xl">
          {stop.year}
        </span>
        <span className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
          {stop.years}
        </span>
      </div>

      {/* Liquid Glass Milestone Card */}
      <div
        className={cn(
          "pl-12 md:pl-0",
          isLeftOnDesktop ? "md:order-1 md:pr-2" : "md:order-2 md:pl-2"
        )}
      >
        <MotionReveal delay={index * 0.08}>
          <LiquidCard className="p-5 sm:p-6">
            <div className="space-y-4">
              {/* Header: Badges + School Info on Left, Logo Aligned Independently on Right */}
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider"
                      style={{
                        backgroundColor: "var(--cs-tag-bg)",
                        color: "var(--cs-tag-text)",
                      }}
                    >
                      {stop.level}
                    </span>

                    {stop.current ? (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider"
                        style={{
                          backgroundColor: "var(--cs-pill-bg)",
                          color: "var(--cs-pill-text)",
                        }}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                        Now
                      </span>
                    ) : null}

                    <span className="font-mono text-xs text-muted md:hidden">
                      {stop.years}
                    </span>
                  </div>

                  {/* School & Qualification */}
                  <div className="space-y-1">
                    <h3 className="font-heading text-lg leading-snug text-foreground sm:text-xl">
                      {stop.school}
                    </h3>
                    <p className="text-sm text-muted">{stop.qualification}</p>
                    {stop.status ? (
                      <p className="font-mono text-xs text-accent-secondary">
                        {stop.status}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Institution Logo or Clean Emblem (scales independently without pushing text down) */}
                <div
                  className="flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border p-1.5"
                  style={{
                    width: stop.logo?.size ?? 64,
                    height: stop.logo?.size ?? 64,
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
                          className="h-6 w-6 text-accent"
                          aria-hidden="true"
                        />
                      ) : (
                        <Award
                          className="h-6 w-6 text-accent-secondary"
                          aria-hidden="true"
                        />
                      )
                    }
                  />
                </div>
              </div>

              {/* Headline Result Callout */}
              <div
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3"
                style={{
                  borderColor: "var(--cs-divider)",
                  backgroundColor: "var(--cs-control-bg)",
                }}
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-heading text-2xl font-semibold tabular-nums text-accent sm:text-3xl">
                    {stop.headline.value}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider text-muted">
                    {stop.headline.label}
                  </span>
                </div>

                {stop.highlight ? (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-foreground">
                    <Sparkles
                      className="h-3.5 w-3.5 text-accent"
                      aria-hidden="true"
                    />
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
                      className="rounded-lg border px-2.5 py-1 font-mono text-xs text-foreground"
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

              {/* Interactive Semester GPA Path */}
              {stop.gpaPath && stop.gpaPath.length > 0 ? (
                <GpaProgressionBar terms={stop.gpaPath} />
              ) : null}
            </div>
          </LiquidCard>
        </MotionReveal>
      </div>
    </li>
  );
}

function GpaProgressionBar({ terms }: { terms: GpaTerm[] }) {
  const hasDeansList = terms.some((t) => t.deansList);

  return (
    <div
      className="space-y-3 border-t pt-4"
      style={{ borderColor: "var(--cs-divider)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
        <span className="text-muted">Semester Progression</span>
        {hasDeansList ? (
          <span className="inline-flex items-center gap-1 text-accent">
            <span aria-hidden="true">★</span>
            <span>Dean&apos;s List</span>
          </span>
        ) : null}
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {terms.map((t) => {
          const isRunning = t.value === null;
          return (
            <div
              key={t.term}
              className={cn(
                "flex flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition",
                t.deansList
                  ? "border-accent/45"
                  : isRunning
                    ? "border-accent-secondary/40 border-dashed"
                    : "border-[var(--cs-divider)]"
              )}
              style={{
                backgroundColor: t.deansList
                  ? "var(--cs-pill-bg)"
                  : "var(--cs-control-bg)",
              }}
            >
              <span className="font-mono text-[11px] text-muted">
                {t.term}
                {t.deansList ? (
                  <span className="ml-0.5 text-accent" aria-label="Dean's List">
                    ★
                  </span>
                ) : null}
              </span>
              <span
                className={cn(
                  "mt-0.5 font-heading text-sm font-semibold tabular-nums",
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
