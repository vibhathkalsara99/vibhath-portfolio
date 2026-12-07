"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Maximize2,
} from "lucide-react";
import { Lightbox } from "@/components/ui/Lightbox";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GithubIcon } from "@/components/ui/SocialIcons";
import { TechIcon } from "@/components/ui/TechIcon";
import { projects } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSwipe } from "@/hooks/useSwipe";
import { cn } from "@/lib/cn";
import type { PhotoItem, ProjectItem } from "@/types/portfolio";

const pad = (n: number) => String(n).padStart(2, "0");
const SPINE_WIDTH = 60;
const DECK_GAP = 10;
const MAX_VISIBLE_PANELS = 4; // 1 expanded project + 3 visible vertical spines

function computeWindowStart(
  target: number,
  prevStart: number,
  total: number,
  visibleCount: number
) {
  const maxStart = Math.max(0, total - visibleCount);
  if (maxStart === 0) return 0;

  // Jumping outside current window (dots, wrap-around, deep link)
  if (target < prevStart) {
    return Math.max(0, Math.min(maxStart, target - 1));
  }
  if (target >= prevStart + visibleCount) {
    return Math.max(0, Math.min(maxStart, target - visibleCount + 2));
  }

  // Clicking the rightmost visible spine reveals the next project on the right
  if (target === prevStart + visibleCount - 1 && target < total - 1) {
    return Math.min(maxStart, prevStart + 1);
  }

  // Clicking the leftmost visible spine reveals the previous project on the left
  if (target === prevStart && target > 0) {
    return Math.max(0, prevStart - 1);
  }

  return Math.max(0, Math.min(maxStart, prevStart));
}

export function ProjectsSection() {
  const total = projects.length;
  const visibleCount = Math.min(MAX_VISIBLE_PANELS, total);
  const visibleSpines = Math.max(0, visibleCount - 1);

  const [index, setIndex] = React.useState(0);
  const [windowStart, setWindowStart] = React.useState(0);
  const [expandedWidth, setExpandedWidth] = React.useState(0);

  const hiddenLeft = windowStart;
  const hiddenRight = Math.max(0, total - (windowStart + visibleCount));
  const [lightboxPhoto, setLightboxPhoto] = React.useState<{
    photo: PhotoItem;
    label: string;
  } | null>(null);
  const [hasRealImage, setHasRealImage] = React.useState<Record<string, boolean>>({});

  const sectionRef = React.useRef<HTMLDivElement>(null);
  const deckRowRef = React.useRef<HTMLDivElement>(null);
  const preloadedAllRef = React.useRef(false);
  const reduced = useReducedMotion();

  const current = projects[index];

  const selectProject = React.useCallback(
    (target: number) => {
      if (total <= 1) return;
      const next = ((target % total) + total) % total;
      if (next === index) return;
      setIndex(next);
      setWindowStart((prev) =>
        computeWindowStart(next, prev, total, visibleCount)
      );
    },
    [index, total, visibleCount]
  );

  // Track exact expanded panel width (always sized for 3 spines, regardless of total projects)
  React.useEffect(() => {
    const row = deckRowRef.current;
    if (!row) return;

    const updateWidth = () => {
      const w = row.clientWidth;
      if (w <= 0) return;
      const locked = Math.max(
        520,
        w - visibleSpines * SPINE_WIDTH - visibleSpines * DECK_GAP
      );
      setExpandedWidth((prev) => (Math.abs(prev - locked) < 1 ? prev : locked));
    };

    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(row);
    return () => ro.disconnect();
  }, [visibleSpines]);

  // Preload adjacent screenshots & detect which real screenshots exist in /public/images/projects
  React.useEffect(() => {
    if (total === 0) return;
    const candidates = [
      projects[index],
      projects[(index + 1) % total],
      projects[(index - 1 + total) % total],
    ];

    for (const p of candidates) {
      const src = p?.image?.src;
      if (!src || hasRealImage[src] !== undefined) continue;
      const img = new window.Image();
      img.onload = () => {
        setHasRealImage((prev) =>
          prev[src] === true ? prev : { ...prev, [src]: true }
        );
      };
      img.onerror = () => {
        setHasRealImage((prev) =>
          prev[src] === false ? prev : { ...prev, [src]: false }
        );
      };
      img.src = src;
    }
  }, [index, total, hasRealImage]);

  // Warm remaining screenshots when Projects nears the viewport
  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el || preloadedAllRef.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || preloadedAllRef.current) return;
        preloadedAllRef.current = true;
        for (const p of projects) {
          if (!p.image?.src) continue;
          const img = new window.Image();
          img.src = p.image.src;
        }
        io.disconnect();
      },
      { rootMargin: "360px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Cross-section deep-linking (e.g. from Achievements "View Project ->")
  React.useEffect(() => {
    const onSelectEvent = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      const target = projects.findIndex((p) => p.id === id);
      if (target < 0) return;
      setIndex(target);
      setWindowStart((prev) =>
        computeWindowStart(target, prev, total, visibleCount)
      );
    };
    window.addEventListener("portfolio:select-project", onSelectEvent);
    return () =>
      window.removeEventListener("portfolio:select-project", onSelectEvent);
  }, [total, visibleCount]);

  // Keyboard navigation when Projects section is visible on screen
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (lightboxPhoto) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const inFocusBand =
        rect.top < window.innerHeight * 0.65 &&
        rect.bottom > window.innerHeight * 0.35;
      if (!inFocusBand) return;

      event.preventDefault();
      if (event.key === "ArrowRight") selectProject(index + 1);
      if (event.key === "ArrowLeft") selectProject(index - 1);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, lightboxPhoto, selectProject]);

  const swipe = useSwipe({
    onSwipeLeft: () => selectProject(index + 1),
    onSwipeRight: () => selectProject(index - 1),
  });

  if (!current) return null;

  const openProjectLightbox = (proj: ProjectItem) => {
    if (!proj.image?.src) return;
    setLightboxPhoto({
      photo: {
        src: proj.image.src,
        alt: proj.image.alt,
        caption: `${proj.name} — ${proj.subtitle}`,
      },
      label: proj.name,
    });
  };

  return (
    <div ref={sectionRef} className="space-y-5 sm:space-y-6">
      <MotionReveal>
        <SectionHeading
          align="center"
          index="04"
          eyebrow="Projects"
          title="Things I’ve architected & shipped."
          description="Real-world software solutions crafted with clean architecture, automation, and modern web tech."
        />
      </MotionReveal>

      {/* Top Controls Bar: Centered Instruction + Top-Right Prev/Next Arrows (Desktop Deck) */}
      <div
        data-bg-clear="soft"
        className="relative hidden min-h-[36px] items-center justify-center px-1 lg:flex"
      >
        <p className="hidden text-center font-sans text-xs font-medium text-muted/85 lg:block">
          <span>Use ← → keys</span>
          <span className="mx-2 text-accent" aria-hidden="true">
            ·
          </span>
          <span>Click a spine to switch</span>
        </p>

        <div className="flex items-center gap-2 lg:absolute lg:right-1">
          <button
            type="button"
            onClick={() => selectProject(index - 1)}
            aria-label="Previous project"
            className="liquid-glass liquid-glass-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => selectProject(index + 1)}
            aria-label="Next project"
            className="liquid-glass liquid-glass-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ==================== DESKTOP SMOOTH SLIDING EXPANDING DECK (lg+) ==================== */}
      <div
        role="tablist"
        aria-label="Interactive projects deck"
        className="hidden lg:flex lg:items-center lg:gap-3"
        {...swipe}
      >
        {/* Left Circular Indicator when earlier projects are hidden */}
        {hiddenLeft > 0 ? (
          <button
            type="button"
            onClick={() => selectProject(windowStart - 1)}
            aria-label={`Show ${hiddenLeft} earlier project${hiddenLeft > 1 ? "s" : ""}`}
            title={`Show ${hiddenLeft} earlier project${hiddenLeft > 1 ? "s" : ""}`}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border font-sans text-xs font-bold tabular-nums shadow-md transition duration-200 hover:scale-110"
            style={{
              borderColor: "var(--cs-pill-border)",
              backgroundColor: "var(--cs-pill-bg)",
              color: "var(--cs-pill-text)",
            }}
          >
            +{hiddenLeft}
          </button>
        ) : null}

        <div ref={deckRowRef} className="projects-deck-row min-w-0 flex-1">
          {projects.map((proj, idx) => {
            const active = idx === index;
            const visible =
              idx >= windowStart && idx < windowStart + visibleCount;
            const isLastVisible = idx === windowStart + visibleCount - 1;
            const canZoom = Boolean(
              proj.image?.src && hasRealImage[proj.image.src]
            );
            const slideOffset = idx < index ? "-18px" : "18px";

            return (
              <div
                key={`${proj.id}-${idx}`}
                data-active={active ? "true" : "false"}
                data-visible={visible ? "true" : "false"}
                data-last-visible={isLastVisible ? "true" : "false"}
                aria-hidden={!visible}
                className="liquid-glass projects-deck-panel rounded-3xl"
                style={
                  {
                    "--slide-offset": slideOffset,
                  } as React.CSSProperties
                }
              >
                {/* Layer 1: Collapsed Vertical Spine (60px wide, max 3 visible at once) */}
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Expand ${proj.name}`}
                  tabIndex={active || !visible ? -1 : 0}
                  onClick={() => selectProject(idx)}
                  className="projects-deck-spine-layer group flex h-full cursor-pointer flex-col items-center justify-between px-1.5 py-5"
                >
                  <span className="font-sans text-xs font-semibold tracking-wider text-accent tabular-nums transition-transform duration-300 group-hover:scale-110">
                    {pad(idx + 1)}
                  </span>

                  <div className="flex min-h-0 flex-1 flex-col items-center justify-center py-2.5">
                    <span
                      className="max-h-[340px] truncate font-heading text-sm font-semibold tracking-tight text-foreground/85 transition-colors duration-200 group-hover:text-foreground"
                      style={{
                        writingMode: "vertical-rl",
                        transform: "rotate(180deg)",
                      }}
                    >
                      {proj.name}
                    </span>
                  </div>

                  <span
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-300 group-hover:border-accent/50 group-hover:text-accent"
                    style={{
                      borderColor: "var(--cs-divider)",
                      backgroundColor: "var(--cs-control-bg)",
                    }}
                  >
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </span>
                </button>

                {/* Layer 2: Expanded Detail Content (locked width prevents text reflow while sliding) */}
                <div
                  role="tabpanel"
                  aria-label={proj.name}
                  aria-hidden={!active}
                  className="projects-deck-detail-layer p-5 xl:p-6"
                  style={{
                    width: expandedWidth > 0 ? `${expandedWidth}px` : "100%",
                  }}
                >
                  <ExpandedProjectContent
                    project={proj}
                    index={idx}
                    isActive={active}
                    canZoom={canZoom}
                    onOpenLightbox={() => openProjectLightbox(proj)}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Circular Indicator centered next to the last vertical spine */}
        {hiddenRight > 0 ? (
          <button
            type="button"
            onClick={() => selectProject(windowStart + visibleCount)}
            aria-label={`Show ${hiddenRight} more project${hiddenRight > 1 ? "s" : ""}`}
            title={`Show ${hiddenRight} more project${hiddenRight > 1 ? "s" : ""}`}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border font-sans text-xs font-bold tabular-nums shadow-md transition duration-200 hover:scale-110"
            style={{
              borderColor: "var(--cs-pill-border)",
              backgroundColor: "var(--cs-pill-bg)",
              color: "var(--cs-pill-text)",
            }}
          >
            +{hiddenRight}
          </button>
        ) : null}
      </div>

      {/* ==================== MOBILE / TABLET VERTICAL EXPANDING DECK (< lg) ==================== */}
      <div className="space-y-3 lg:hidden" {...swipe}>
        {projects.map((proj, idx) => {
          const active = idx === index;
          const canZoom = Boolean(
            proj.image?.src && hasRealImage[proj.image.src]
          );

          return (
            <div
              key={`mobile-${proj.id}-${idx}`}
              className="liquid-glass overflow-hidden rounded-2xl transition-colors duration-200"
              style={
                active ? { borderColor: "var(--cs-pill-border)" } : undefined
              }
            >
              <button
                type="button"
                aria-expanded={active}
                onClick={() => selectProject(idx)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={cn(
                      "font-sans text-xs font-semibold tabular-nums",
                      active ? "text-accent" : "text-muted"
                    )}
                  >
                    {pad(idx + 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-base font-semibold text-foreground">
                      {proj.name}
                    </p>
                    {!active ? (
                      <p className="truncate font-sans text-xs text-muted">
                        {proj.type}
                        {proj.status ? ` · ${proj.status}` : ""}
                      </p>
                    ) : null}
                  </div>
                </div>

                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "h-4 w-4 shrink-0 text-muted transition-transform duration-300",
                    active && "rotate-180 text-accent"
                  )}
                />
              </button>

              <AnimatePresence initial={false}>
                {active ? (
                  <motion.div
                    initial={
                      reduced ? { opacity: 1 } : { opacity: 0, height: 0 }
                    }
                    animate={{ opacity: 1, height: "auto" }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div
                      className="border-t px-4 pt-4 pb-5 sm:px-5"
                      style={{ borderColor: "var(--cs-divider)" }}
                    >
                      <ExpandedProjectContent
                        project={proj}
                        index={idx}
                        isActive={active}
                        canZoom={canZoom}
                        onOpenLightbox={() => openProjectLightbox(proj)}
                      />
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* ==================== COMPACT DECK NAVIGATION FOOTER ==================== */}
      <div
        data-bg-clear="soft"
        className="flex items-center justify-center px-1"
      >
        <div className="flex items-center gap-3">
          <span className="font-sans text-xs font-medium text-muted tabular-nums">
            <strong className="font-semibold text-foreground">
              {pad(index + 1)}
            </strong>{" "}
            / {pad(total)}
          </span>

          <div className="flex items-center gap-1.5" aria-hidden="true">
            {projects.map((p, i) => (
              <button
                key={`dot-${p.id}-${i}`}
                type="button"
                tabIndex={-1}
                onClick={() => selectProject(i)}
                className={cn(
                  "h-1.5 cursor-pointer rounded-full transition-all duration-300",
                  i === index
                    ? "w-6 bg-accent"
                    : "w-1.5 bg-muted/35 hover:bg-muted/65"
                )}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Full-Screen Screenshot Lightbox */}
      {lightboxPhoto ? (
        <Lightbox
          photos={[lightboxPhoto.photo]}
          label={lightboxPhoto.label}
          onClose={() => setLightboxPhoto(null)}
        />
      ) : null}
    </div>
  );
}

interface ExpandedProjectContentProps {
  project: ProjectItem;
  index: number;
  isActive: boolean;
  canZoom: boolean;
  onOpenLightbox: () => void;
}

function ExpandedProjectContent({
  project,
  index,
  isActive,
  canZoom,
  onOpenLightbox,
}: ExpandedProjectContentProps) {
  const fit = project.image?.fit ?? "cover";
  const linkTabIndex = isActive ? undefined : -1;

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      {/* Main 2-Column Body: All Project Text (Left) + Larger Preview & Action Buttons (Right) */}
      <div className="projects-deck-body">
        {/* Left Column: Badges, Context, Title, Subtitle & Highlights */}
        <div className="min-w-0 flex-1 space-y-3.5">
          <div className="space-y-1.5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 font-sans text-xs font-semibold tabular-nums"
                style={{
                  backgroundColor: "var(--cs-pill-bg)",
                  color: "var(--cs-pill-text)",
                }}
              >
                {pad(index + 1)} · {project.type}
              </span>
              {project.status ? (
                <span
                  className="rounded-full border px-2.5 py-0.5 font-sans text-xs font-medium text-accent-secondary"
                  style={{
                    borderColor: "var(--cs-divider)",
                    backgroundColor: "var(--cs-control-bg)",
                  }}
                >
                  {project.status}
                </span>
              ) : null}
            </div>

            <p className="font-sans text-xs font-semibold uppercase tracking-[0.08em] text-accent-secondary">
              {project.context}
            </p>

            <h3 className="font-heading text-2xl leading-tight font-semibold text-foreground sm:text-[28px]">
              {project.name}
            </h3>

            <p className="font-sans text-sm leading-relaxed text-muted sm:text-[15px]">
              {project.subtitle}
            </p>
          </div>

          <ul className="space-y-2">
            {project.built.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 font-sans text-sm leading-snug text-muted sm:text-[14.5px]"
              >
                <span
                  aria-hidden="true"
                  className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Column: Browser-Framed 16:10 Preview + Action Links Directly Underneath */}
        <div className="projects-deck-media">
          <div
            role={canZoom ? "button" : undefined}
            tabIndex={canZoom && isActive ? 0 : undefined}
            onClick={canZoom && isActive ? onOpenLightbox : undefined}
            onKeyDown={
              canZoom && isActive
                ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpenLightbox();
                  }
                }
                : undefined
            }
            aria-label={
              canZoom ? `Open full screenshot of ${project.name}` : undefined
            }
            className={cn(
              "group overflow-hidden rounded-2xl border transition-colors duration-300",
              canZoom && "cursor-pointer hover:border-accent/55"
            )}
            style={{
              borderColor: "var(--cs-glass-border)",
              backgroundColor: "var(--cs-surface)",
              boxShadow: "0 12px 26px -14px rgba(0, 0, 0, 0.35)",
            }}
          >
            {/* Copper Slate Browser Window Chrome */}
            <div
              aria-hidden="true"
              className="flex h-7 items-center border-b px-3"
              style={{
                borderColor: "var(--cs-divider)",
                backgroundColor: "var(--cs-control-bg)",
              }}
            >
              <div className="flex shrink-0 items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: "var(--cs-accent)" }}
                />
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: "var(--cs-accent-secondary)" }}
                />
                <span
                  className="h-2 w-2 rounded-full opacity-55"
                  style={{ backgroundColor: "var(--cs-muted)" }}
                />
              </div>
            </div>

            {/* Browser Viewport Screenshot */}
            <div
              className="projects-deck-preview relative overflow-hidden"
              style={{
                background: project.image?.bg ?? "var(--cs-control-bg)",
              }}
            >
              <SafeImage
                src={project.image?.src}
                alt={project.image?.alt ?? `${project.name} screenshot`}
                width={project.image?.width ?? 1600}
                height={project.image?.height ?? 1000}
                className={cn(
                  "h-full w-full transition-transform duration-500 select-none",
                  fit === "contain" ? "object-contain p-1.5" : "object-cover",
                  canZoom && "group-hover:scale-[1.03]"
                )}
                style={
                  project.image?.position
                    ? { objectPosition: project.image.position }
                    : undefined
                }
                fallback={<CompactMockupFallback project={project} index={index} />}
              />

              {canZoom ? (
                <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/65 px-2.5 py-1 font-sans text-xs font-medium text-white backdrop-blur-md transition group-hover:scale-105 group-hover:bg-black/80">
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                  <span>Zoom</span>
                </span>
              ) : null}
            </div>
          </div>

          {/* Live & GitHub Action Buttons Underneath Preview */}
          {project.links.live &&
          project.links.githubFrontend &&
          project.links.githubBackend ? (
            <div className="space-y-2.5">
              {/* Upper Row: Frontend & Backend GitHub Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={project.links.githubFrontend}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={linkTabIndex}
                  className="liquid-glass liquid-glass-interactive inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 font-sans text-xs font-medium text-foreground sm:text-[13px]"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span>Frontend</span>
                </a>
                <a
                  href={project.links.githubBackend}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={linkTabIndex}
                  className="liquid-glass liquid-glass-interactive inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 font-sans text-xs font-medium text-foreground sm:text-[13px]"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span>Backend</span>
                </a>
              </div>

              {/* Lower Row: Full-Width Live Button */}
              <a
                href={project.links.live}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={linkTabIndex}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 font-sans text-xs font-semibold text-white shadow-md transition hover:scale-[1.02] sm:text-[13px]"
                style={{ background: "var(--cs-btn-primary)" }}
              >
                <span>Live</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              {project.links.live ? (
                <a
                  href={project.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={linkTabIndex}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 font-sans text-xs font-semibold text-white shadow-md transition hover:scale-[1.02] sm:text-[13px]"
                  style={{ background: "var(--cs-btn-primary)" }}
                >
                  <span>Live</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : null}

              {project.links.github ? (
                <a
                  href={project.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={linkTabIndex}
                  className="liquid-glass liquid-glass-interactive inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 font-sans text-xs font-medium text-foreground sm:text-[13px]"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span>Source Code</span>
                </a>
              ) : null}

              {project.links.githubFrontend ? (
                <a
                  href={project.links.githubFrontend}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={linkTabIndex}
                  className="liquid-glass liquid-glass-interactive inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 font-sans text-xs font-medium text-foreground sm:text-[13px]"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span>Frontend</span>
                </a>
              ) : null}

              {project.links.githubBackend ? (
                <a
                  href={project.links.githubBackend}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={linkTabIndex}
                  className="liquid-glass liquid-glass-interactive inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 font-sans text-xs font-medium text-foreground sm:text-[13px]"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span>Backend</span>
                </a>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Dedicated Technologies Used Bar at the Bottom */}
      <div
        className="mt-auto flex flex-wrap items-center gap-2 border-t pt-3.5"
        style={{ borderColor: "var(--cs-divider)" }}
      >
        {project.tech.map((chip) => (
          <span
            key={chip.name}
            className="inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 font-sans text-xs font-medium text-foreground sm:px-3 sm:py-1.5 sm:text-[13px]"
            style={{
              borderColor: "var(--cs-divider)",
              backgroundColor: "var(--cs-control-bg)",
            }}
          >
            <span className="text-accent-secondary">
              <TechIcon
                name={chip.name}
                icon={chip.icon}
                glyph={chip.glyph}
                size={15}
              />
            </span>
            <span>{chip.name}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Compact architectural Copper Slate thumbnail shown until a real 16:10 screenshot
 * is dropped into `/public/images/projects/<id>.webp`.
 */
function CompactMockupFallback({
  project,
  index,
}: {
  project: ProjectItem;
  index: number;
}) {
  const isEven = index % 2 === 0;
  const barHeights = isEven ? [45, 86, 62, 92] : [72, 54, 94, 78];

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-3"
      style={{
        background: isEven
          ? "linear-gradient(135deg, rgba(234, 88, 12, 0.30) 0%, rgba(15, 23, 42, 0.84) 56%, rgba(2, 132, 199, 0.30) 100%)"
          : "linear-gradient(135deg, rgba(2, 132, 199, 0.32) 0%, rgba(15, 23, 42, 0.84) 56%, rgba(234, 88, 12, 0.28) 100%)",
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

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2 py-0.5 font-sans text-[11px] font-medium text-slate-100 backdrop-blur-sm">
          <Layers className="h-3 w-3 text-accent" aria-hidden="true" />
          <span>16:10 Slot</span>
        </span>
        <span className="font-sans text-[11px] font-medium text-slate-300/80 tabular-nums">
          {project.tech.length} tech
        </span>
      </div>

      {/* Mini UI preview graphic using explicit colors so it always renders crisply */}
      <div className="relative z-10 my-auto flex items-end justify-between gap-2.5 rounded-xl border border-white/15 bg-black/40 p-2 backdrop-blur-md">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div
            className="h-1.5 w-8 rounded-full"
            style={{ backgroundColor: "rgba(251, 146, 60, 0.85)" }}
          />
          <p className="truncate font-heading text-xs font-semibold text-white">
            {project.name}
          </p>
          <div
            className="h-1.5 w-4/5 rounded-full"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.22)" }}
          />
        </div>
        <div
          className="flex shrink-0 items-end gap-1"
          style={{ width: "44px", height: "32px" }}
        >
          {barHeights.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-sm"
              style={{
                height: `${h}%`,
                backgroundColor:
                  i === 1
                    ? "rgba(251, 146, 60, 0.9)"
                    : i === 3
                      ? "rgba(56, 189, 248, 0.85)"
                      : "rgba(255, 255, 255, 0.25)",
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 truncate font-sans text-[11px] text-slate-300/75">
        /public/images/projects/
      </div>
    </div>
  );
}
