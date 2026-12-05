"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Camera,
  ChevronLeft,
  ChevronRight,
  Crown,
  Maximize2,
  Medal,
  Trophy,
} from "lucide-react";
import { Lightbox } from "@/components/ui/Lightbox";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { competitions, projects } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { scrollToSection } from "@/lib/scroll";
import type {
  CompetitionItem,
  CompetitionResult,
  PhotoItem,
} from "@/types/portfolio";

type TierFilter = "All" | "Finalist" | "Semi-Finalist" | "Top Placings";

const TIER_FILTERS: TierFilter[] = [
  "All",
  "Finalist",
  "Semi-Finalist",
  "Top Placings",
];

function matchesTier(result: CompetitionResult, filter: TierFilter): boolean {
  if (filter === "All") return true;
  if (filter === "Top Placings") {
    return result === "Top 10" || result === "Top 20" || result === "Participant";
  }
  return result === filter;
}

function getTierMeta(result: CompetitionResult) {
  switch (result) {
    case "Champion":
      return {
        tier: "champion" as const,
        Icon: Trophy,
        badgeStyle: {
          backgroundColor: "var(--cs-pill-bg)",
          color: "var(--cs-pill-text)",
          borderColor: "var(--cs-pill-border)",
        },
      };
    case "Finalist":
      return {
        tier: "finalist" as const,
        Icon: Medal,
        badgeStyle: {
          backgroundColor: "rgba(2, 132, 199, 0.82)",
          color: "#FFFFFF",
          borderColor: "rgba(255, 255, 255, 0.22)",
        },
      };
    default:
      return {
        tier: "placing" as const,
        Icon: Award,
        badgeStyle: {
          backgroundColor: "rgba(15, 23, 42, 0.78)",
          color: "#F1F5F9",
          borderColor: "rgba(255, 255, 255, 0.2)",
        },
      };
  }
}

function buildSummaryLine(items: CompetitionItem[]): string {
  const champs = items.filter((c) => c.result === "Champion").length;
  const finals = items.filter((c) => c.result === "Finalist").length;
  const semis = items.filter((c) => c.result === "Semi-Finalist").length;
  const leads = items.filter((c) => c.teamLead).length;

  const parts: string[] = [];
  if (champs > 0) {
    parts.push(`${champs} ${champs === 1 ? "championship" : "championships"}`);
  }
  if (finals > 0) {
    parts.push(`${finals} ${finals === 1 ? "final" : "finals"}`);
  }
  if (semis > 0) {
    parts.push(`${semis} ${semis === 1 ? "semi-final" : "semi-finals"}`);
  }
  if (leads > 0) {
    parts.push(`team lead in ${leads}`);
  }

  if (parts.length === 0) {
    return `${items.length} competitions and engineering challenges so far.`;
  }
  if (parts.length === 1) {
    return `${items.length} competitions so far: ${parts[0]}.`;
  }
  const last = parts.pop();
  return `${items.length} competitions so far: ${parts.join(", ")}, and ${last}.`;
}

export function AchievementsSection() {
  const [activeFilter, setActiveFilter] = React.useState<TierFilter>("All");
  const [lightboxData, setLightboxData] = React.useState<{
    photos: PhotoItem[];
    label: string;
  } | null>(null);
  const [hasRealPhoto, setHasRealPhoto] = React.useState<
    Record<string, boolean>
  >({});
  const [canLeft, setCanLeft] = React.useState(false);
  const [canRight, setCanRight] = React.useState(true);

  const railRef = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const champions = React.useMemo(
    () => competitions.filter((item) => item.result === "Champion"),
    []
  );

  // Detect which competition photos exist on disk so Lightbox "view" triggers cleanly
  React.useEffect(() => {
    for (const item of competitions) {
      const firstSrc = item.photos[0]?.src;
      if (!firstSrc || hasRealPhoto[item.id] !== undefined) continue;
      const img = new window.Image();
      img.onload = () => {
        setHasRealPhoto((prev) =>
          prev[item.id] === true ? prev : { ...prev, [item.id]: true }
        );
      };
      img.onerror = () => {
        setHasRealPhoto((prev) =>
          prev[item.id] === false ? prev : { ...prev, [item.id]: false }
        );
      };
      img.src = firstSrc;
    }
  }, [hasRealPhoto]);

  const otherCompetitions = React.useMemo(
    () => competitions.filter((item) => item.result !== "Champion"),
    []
  );

  const counts = React.useMemo(() => {
    const map: Record<TierFilter, number> = {
      All: otherCompetitions.length,
      Finalist: 0,
      "Semi-Finalist": 0,
      "Top Placings": 0,
    };
    for (const c of otherCompetitions) {
      if (c.result === "Finalist") map.Finalist += 1;
      else if (c.result === "Semi-Finalist") map["Semi-Finalist"] += 1;
      else map["Top Placings"] += 1;
    }
    return map;
  }, [otherCompetitions]);

  const showSpotlight = champions.length > 0;

  const deckItems = React.useMemo(() => {
    if (activeFilter === "All") return otherCompetitions;
    return otherCompetitions.filter((item) =>
      matchesTier(item.result, activeFilter)
    );
  }, [activeFilter, otherCompetitions]);

  const updateScrollEdges = React.useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  React.useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    el.scrollTo({ left: 0, behavior: "auto" });
    const raf = requestAnimationFrame(updateScrollEdges);
    const ro = new ResizeObserver(updateScrollEdges);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [activeFilter, deckItems.length, updateScrollEdges]);

  const scrollDeck = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(320, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: dir * step,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const handleViewProject = React.useCallback((projectId: string) => {
    window.dispatchEvent(
      new CustomEvent<string>("portfolio:select-project", { detail: projectId })
    );
    scrollToSection("projects");
  }, []);

  const summaryText = React.useMemo(() => buildSummaryLine(competitions), []);

  return (
    <div className="space-y-8 sm:space-y-10">
      <MotionReveal>
        <SectionHeading
          align="center"
          index="05"
          eyebrow="Achievements"
          title="Competitions & wins."
          description={summaryText}
        />
      </MotionReveal>

      {/* ==================== FEATURED CHAMPION SPOTLIGHT CARD(S) ==================== */}
      {showSpotlight ? (
        <div className="space-y-6">
          {champions.map((champ) => (
            <MotionReveal key={champ.id}>
              <ChampionSpotlightCard
                item={champ}
                canOpenPhotos={Boolean(
                  champ.photos.length > 0 && hasRealPhoto[champ.id]
                )}
                onViewProject={handleViewProject}
                onOpenPhotos={(photos, label) =>
                  setLightboxData({ photos, label })
                }
              />
            </MotionReveal>
          ))}
        </div>
      ) : null}

      {/* ==================== FILTER BAR + HORIZONTAL DECK CONTROLS ==================== */}
      <div
        data-bg-clear="soft"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div
          role="tablist"
          aria-label="Filter achievements by tier"
          className="flex flex-wrap items-center gap-2"
        >
          {TIER_FILTERS.filter((tier) => tier === "All" || counts[tier] > 0).map(
            (tier) => {
              const active = activeFilter === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tier)}
                  className={cn(
                    "relative cursor-pointer rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium transition-colors sm:text-[13px]",
                    active
                      ? "border-accent/50 text-foreground"
                      : "border-[var(--cs-glass-border)] bg-[var(--cs-glass-bg)] text-muted hover:text-foreground"
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="achievement-filter-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 -z-10 rounded-full"
                      style={{ backgroundColor: "var(--cs-pill-bg)" }}
                    />
                  ) : null}
                  <span>{tier}</span>
                  <span
                    className={cn(
                      "ml-1.5 tabular-nums",
                      active ? "text-accent" : "opacity-70"
                    )}
                  >
                    {counts[tier]}
                  </span>
                </button>
              );
            }
          )}
        </div>

        {/* Left / Right Deck Navigation Buttons */}
        {deckItems.length > 0 ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollDeck(-1)}
              disabled={!canLeft}
              aria-label="Scroll achievements left"
              className="liquid-glass liquid-glass-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollDeck(1)}
              disabled={!canRight}
              aria-label="Scroll achievements right"
              className="liquid-glass liquid-glass-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      {/* ==================== HORIZONTAL ACHIEVEMENTS CARD DECK ==================== */}
      {deckItems.length > 0 ? (
        <div
          ref={railRef}
          onScroll={updateScrollEdges}
          className="no-scrollbar -mt-2 flex snap-x snap-mandatory gap-5 overflow-x-auto pt-2 pb-3"
        >
          {deckItems.map((item, idx) => (
            <div
              key={item.id}
              className="flex w-[308px] shrink-0 snap-start sm:w-[356px]"
            >
              <PodiumDeckCard
                item={item}
                index={idx}
                canOpenPhotos={Boolean(
                  item.photos.length > 0 && hasRealPhoto[item.id]
                )}
                onViewProject={handleViewProject}
                onOpenPhotos={(photos, label) =>
                  setLightboxData({ photos, label })
                }
              />
            </div>
          ))}
        </div>
      ) : null}

      {/* Competition Event Photo Lightbox */}
      {lightboxData ? (
        <Lightbox
          photos={lightboxData.photos}
          label={lightboxData.label}
          onClose={() => setLightboxData(null)}
        />
      ) : null}
    </div>
  );
}

interface ChampionSpotlightCardProps {
  item: CompetitionItem;
  canOpenPhotos: boolean;
  onViewProject: (projectId: string) => void;
  onOpenPhotos: (photos: PhotoItem[], label: string) => void;
}

function ChampionSpotlightCard({
  item,
  canOpenPhotos,
  onViewProject,
  onOpenPhotos,
}: ChampionSpotlightCardProps) {
  const linkedProject = item.projectId
    ? projects.find((p) => p.id === item.projectId)
    : undefined;
  const heroPhoto = item.photos[0];

  return (
    <LiquidCard
      interactive={false}
      className="p-5 sm:p-7 lg:p-8"
      style={{
        borderColor: "var(--cs-pill-border)",
        boxShadow:
          "0 18px 42px -18px rgba(234, 88, 12, 0.32), var(--cs-shadow)",
      }}
    >
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Showcase Photo Frame */}
        <div className="lg:col-span-6">
          <div
            role={canOpenPhotos ? "button" : undefined}
            tabIndex={canOpenPhotos ? 0 : undefined}
            onClick={
              canOpenPhotos
                ? () => onOpenPhotos(item.photos, item.event)
                : undefined
            }
            onKeyDown={
              canOpenPhotos
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onOpenPhotos(item.photos, item.event);
                    }
                  }
                : undefined
            }
            aria-label={
              canOpenPhotos ? `View photos from ${item.event}` : undefined
            }
            className={cn(
              "group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border",
              canOpenPhotos && "cursor-pointer"
            )}
            style={{
              borderColor: "var(--cs-glass-border)",
              backgroundColor: "var(--cs-control-bg)",
            }}
          >
            <SafeImage
              src={heroPhoto?.src}
              alt={heroPhoto?.alt ?? `${item.event} championship photo`}
              width={1600}
              height={1000}
              className={cn(
                "h-full w-full object-cover transition-transform duration-500 select-none",
                canOpenPhotos && "group-hover:scale-[1.03]"
              )}
              fallback={<ChampionPhotoFallback item={item} />}
            />

            {canOpenPhotos ? (
              <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/70 px-3 py-1.5 font-sans text-xs font-medium text-white backdrop-blur-md transition group-hover:scale-105 group-hover:bg-black/85">
                <Maximize2 className="h-3 w-3" aria-hidden="true" />
                <span>
                  view{item.photos.length > 1 ? ` · ${item.photos.length}` : ""}
                </span>
              </span>
            ) : null}
          </div>
        </div>

        {/* Right Info Area: Championship Details */}
        <div className="min-w-0 space-y-3 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center rounded-full border px-3 py-1 font-sans text-xs font-semibold uppercase tracking-[0.14em]"
              style={{
                backgroundColor: "var(--cs-pill-bg)",
                color: "var(--cs-pill-text)",
                borderColor: "var(--cs-pill-border)",
              }}
            >
              {item.result}
            </span>
          </div>

          <h3 className="font-heading text-2xl leading-tight font-semibold text-foreground sm:text-3xl lg:text-[34px]">
            {item.event}
          </h3>

          <p className="font-sans text-sm leading-relaxed text-muted sm:text-base">
            {item.organiser}
          </p>

          <p className="font-sans text-xs font-medium text-muted/85 sm:text-[13px]">
            {item.category} · {item.year}
          </p>

          {item.projectId ? (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onViewProject(item.projectId!)}
                className="group/link inline-flex cursor-pointer items-center gap-1.5 border-b border-accent/55 pb-0.5 font-sans text-sm font-semibold text-accent transition hover:border-accent hover:opacity-90"
              >
                <span>
                  Built {linkedProject ? linkedProject.name : "Project"}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </LiquidCard>
  );
}

function ChampionPhotoFallback({ item }: { item: CompetitionItem }) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-5 sm:p-6"
      style={{
        background:
          "linear-gradient(135deg, rgba(234, 88, 12, 0.30) 0%, rgba(15, 23, 42, 0.86) 54%, rgba(2, 132, 199, 0.28) 100%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(rgba(226,232,240,0.8) 0.75px, transparent 0.75px)",
          backgroundSize: "18px 18px",
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1 font-sans text-xs font-semibold text-white backdrop-blur-sm">
          <Trophy className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <span>1st Place · {item.year}</span>
        </span>
        <span className="font-sans text-xs text-slate-300/80">16:10 Stage Photo</span>
      </div>

      <div className="relative z-10 my-auto flex flex-col items-center justify-center text-center">
        <span
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 text-white shadow-lg"
          style={{ background: "var(--cs-btn-primary)" }}
        >
          <Camera className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="font-heading text-base font-semibold text-white sm:text-lg">
          {item.event}
        </p>
        <p className="mt-1 font-sans text-xs text-slate-300/85">
          Drop your winning photo into /public/images/competitions/
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between font-sans text-xs text-slate-300/75">
        <span>{item.organiser}</span>
        <span>Lightbox ready</span>
      </div>
    </div>
  );
}

interface PodiumDeckCardProps {
  item: CompetitionItem;
  index: number;
  canOpenPhotos: boolean;
  onViewProject: (projectId: string) => void;
  onOpenPhotos: (photos: PhotoItem[], label: string) => void;
}

function PodiumDeckCard({
  item,
  index,
  canOpenPhotos,
  onViewProject,
  onOpenPhotos,
}: PodiumDeckCardProps) {
  const { Icon, badgeStyle } = getTierMeta(item.result);
  const linkedProject = item.projectId
    ? projects.find((p) => p.id === item.projectId)
    : undefined;
  const coverPhoto = item.photos[0];

  return (
    <LiquidCard className="flex w-full flex-col justify-between p-4 sm:p-5">
      <div className="space-y-4">
        {/* 16:10 Event Photo Header */}
        <div
          role={canOpenPhotos ? "button" : undefined}
          tabIndex={canOpenPhotos ? 0 : undefined}
          onClick={
            canOpenPhotos
              ? () => onOpenPhotos(item.photos, item.event)
              : undefined
          }
          onKeyDown={
            canOpenPhotos
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpenPhotos(item.photos, item.event);
                  }
                }
              : undefined
          }
          aria-label={
            canOpenPhotos ? `View photos from ${item.event}` : undefined
          }
          className={cn(
            "group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border",
            canOpenPhotos && "cursor-pointer"
          )}
          style={{
            borderColor: "var(--cs-glass-border)",
            backgroundColor: "var(--cs-control-bg)",
          }}
        >
          <SafeImage
            src={coverPhoto?.src}
            alt={coverPhoto?.alt ?? `${item.event} photo`}
            width={1280}
            height={800}
            className={cn(
              "h-full w-full object-cover transition-transform duration-500 select-none",
              canOpenPhotos && "group-hover:scale-[1.03]"
            )}
            fallback={<DeckPhotoFallback item={item} index={index} />}
          />

          {/* Top-Left Placement & Team Lead Overlay Badges */}
          <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5">
            <span
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-semibold backdrop-blur-md"
              style={badgeStyle}
            >
              <Icon className="h-3 w-3" aria-hidden="true" />
              <span>{item.result}</span>
            </span>

            {item.teamLead ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 font-sans text-[11px] font-medium text-white backdrop-blur-md">
                <Crown className="h-3 w-3 text-accent" aria-hidden="true" />
                <span>Lead</span>
              </span>
            ) : null}
          </div>

          {/* Bottom-Right View Lightbox Pill (when real image exists) */}
          {canOpenPhotos ? (
            <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/70 px-2.5 py-1 font-sans text-xs font-medium text-white backdrop-blur-md transition group-hover:scale-105 group-hover:bg-black/85">
              <Maximize2 className="h-3 w-3" aria-hidden="true" />
              <span>
                view{item.photos.length > 1 ? ` · ${item.photos.length}` : ""}
              </span>
            </span>
          ) : null}
        </div>

        {/* Event Title & Organiser */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate font-sans text-xs font-semibold uppercase tracking-[0.08em] text-accent-secondary">
              {item.category}
            </p>
            <span className="shrink-0 font-sans text-xs font-semibold text-muted tabular-nums">
              {item.year}
            </span>
          </div>
          <h3 className="font-heading text-lg leading-snug font-semibold text-foreground">
            {item.event}
          </h3>
          <p className="font-sans text-sm text-muted">{item.organiser}</p>
        </div>
      </div>

      {/* Footer Action */}
      <div
        className="mt-4 flex items-center justify-between gap-2 border-t pt-3.5"
        style={{ borderColor: "var(--cs-divider)" }}
      >
        {item.projectId ? (
          <button
            type="button"
            onClick={() => onViewProject(item.projectId!)}
            className="group/link inline-flex cursor-pointer items-center gap-1.5 font-sans text-xs font-semibold text-accent transition hover:opacity-85 sm:text-[13px]"
          >
            <span>
              Built {linkedProject ? linkedProject.name : "Project"}
            </span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        ) : (
          <span className="font-sans text-xs text-muted">
            Verified Competition Record
          </span>
        )}
      </div>
    </LiquidCard>
  );
}

function DeckPhotoFallback({
  item,
  index,
}: {
  item: CompetitionItem;
  index: number;
}) {
  const { Icon } = getTierMeta(item.result);
  const isEven = index % 2 === 0;

  return (
    <div
      className="relative flex h-full w-full flex-col justify-end overflow-hidden p-3.5"
      style={{
        background: isEven
          ? "linear-gradient(135deg, rgba(2, 132, 199, 0.28) 0%, rgba(15, 23, 42, 0.86) 58%, rgba(234, 88, 12, 0.24) 100%)"
          : "linear-gradient(135deg, rgba(234, 88, 12, 0.24) 0%, rgba(15, 23, 42, 0.86) 58%, rgba(2, 132, 199, 0.28) 100%)",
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

      <div className="relative z-10 my-auto flex flex-col items-center justify-center pt-5 text-center">
        <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/35 text-accent backdrop-blur-sm">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="max-w-[90%] truncate font-heading text-xs font-semibold text-white sm:text-sm">
          {item.event}
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between font-sans text-[11px] text-slate-300/75">
        <span className="inline-flex items-center gap-1">
          <Camera className="h-3 w-3" aria-hidden="true" />
          <span>Event Photo Slot</span>
        </span>
        <span className="tabular-nums">{item.year}</span>
      </div>
    </div>
  );
}
