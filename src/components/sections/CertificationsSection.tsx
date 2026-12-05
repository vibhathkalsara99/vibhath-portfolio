"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import {
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  ShieldCheck,
  X,
} from "lucide-react";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { certifications } from "@/data/profile";
import { useModalBack } from "@/hooks/useModalBack";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { lockScroll } from "@/lib/scrollLock";
import type {
  CertificationCategory,
  CertificationItem,
} from "@/types/portfolio";

type CertFilter = "All" | CertificationCategory;

const CERT_FILTERS: CertFilter[] = [
  "All",
  "Cloud & Security",
  "Web & Programming",
  "Networking",
  "AI & Data",
];

const emptySubscribe = () => () => {};

export function CertificationsSection() {
  const [activeCategory, setActiveCategory] = React.useState<CertFilter>("All");
  const [selectedCert, setSelectedCert] =
    React.useState<CertificationItem | null>(null);
  const [canLeft, setCanLeft] = React.useState(false);
  const [canRight, setCanRight] = React.useState(true);

  const railRef = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const filtered = React.useMemo(() => {
    if (activeCategory === "All") return certifications;
    return certifications.filter((c) => c.category === activeCategory);
  }, [activeCategory]);

  const counts = React.useMemo(() => {
    const map: Record<CertFilter, number> = {
      All: certifications.length,
      "Cloud & Security": 0,
      "Web & Programming": 0,
      Networking: 0,
      "AI & Data": 0,
    };
    for (const c of certifications) {
      map[c.category] += 1;
    }
    return map;
  }, []);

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
  }, [activeCategory, updateScrollEdges]);

  const scrollShelf = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(320, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: dir * step,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      <MotionReveal>
        <SectionHeading
          align="center"
          index="06"
          eyebrow="Certifications & Credentials"
          title="Verified technical foundations."
          description="Filter by domain and browse credentials across cloud, web engineering, networking, and AI."
        />
      </MotionReveal>

      {/* Filter Bar + Shelf Navigation Arrows */}
      <div
        data-bg-clear="soft"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div
          role="tablist"
          aria-label="Filter certifications by category"
          className="flex flex-wrap items-center gap-2"
        >
          {CERT_FILTERS.filter(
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
                    layoutId="cert-filter-pill"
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

        {/* Carousel Prev / Next Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollShelf(-1)}
            disabled={!canLeft}
            aria-label="Scroll certifications left"
            className="liquid-glass liquid-glass-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollShelf(1)}
            disabled={!canRight}
            aria-label="Scroll certifications right"
            className="liquid-glass liquid-glass-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Credential Shelf */}
      <div
        ref={railRef}
        onScroll={updateScrollEdges}
        className="no-scrollbar -mt-2 flex snap-x snap-mandatory gap-5 overflow-x-auto pt-2 pb-3"
      >
        {filtered.map((cert, idx) => (
          <div
            key={cert.id}
            className="flex w-[330px] shrink-0 snap-start sm:w-[410px] lg:w-[440px]"
          >
            <CertificationCard
              cert={cert}
              index={idx}
              onInspect={() => setSelectedCert(cert)}
            />
          </div>
        ))}
      </div>

      {/* View-Only Credential Inspector Modal */}
      {selectedCert ? (
        <CertificateModal
          cert={selectedCert}
          onClose={() => setSelectedCert(null)}
        />
      ) : null}
    </div>
  );
}

interface CertificationCardProps {
  cert: CertificationItem;
  index: number;
  onInspect: () => void;
}

function CertificationCard({ cert, index, onInspect }: CertificationCardProps) {
  return (
    <LiquidCard className="flex w-full flex-col justify-between p-4 sm:p-5">
      <div className="space-y-4">
        {/* Clickable 16:10 Credential Preview Thumbnail */}
        <button
          type="button"
          onClick={onInspect}
          aria-label={`Inspect ${cert.title} certificate`}
          onContextMenu={(e) => e.preventDefault()}
          className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl border text-left select-none"
          style={{
            borderColor: "var(--cs-glass-border)",
            backgroundColor: "var(--cs-control-bg)",
          }}
        >
          <SafeImage
            src={cert.image}
            alt={`${cert.title} certificate`}
            width={1280}
            height={800}
            className="h-full w-full object-cover transition-transform duration-500 select-none group-hover:scale-[1.03]"
            fallback={<CertificatePreviewFallback cert={cert} index={index} />}
          />

          <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/65 px-2.5 py-1 font-sans text-xs font-medium text-white backdrop-blur-md transition group-hover:scale-105 group-hover:bg-black/80">
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
            <span>Inspect</span>
          </span>
        </button>

        {/* Issuer + Issued Year + Title */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className="rounded-lg px-2 py-0.5 font-sans text-[11px] font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: "var(--cs-tag-bg)",
                color: "var(--cs-tag-text)",
              }}
            >
              {cert.kind}
            </span>
            <span className="font-sans text-xs font-medium text-muted tabular-nums">
              {cert.issued}
            </span>
          </div>

          <h3 className="font-heading text-base leading-snug font-semibold text-foreground sm:text-lg">
            {cert.title}
          </h3>
          <p className="font-sans text-xs font-medium text-accent sm:text-[13px]">
            {cert.issuer}
          </p>
          <p className="pt-0.5 font-sans text-xs leading-relaxed text-muted sm:text-[13px]">
            {cert.description}
          </p>
        </div>
      </div>

      {/* Topic Chips Footer */}
      <div
        className="mt-4 flex flex-wrap gap-1.5 border-t pt-3.5"
        style={{ borderColor: "var(--cs-divider)" }}
      >
        {cert.topics.map((topic) => (
          <span
            key={topic}
            className="rounded-lg border px-2 py-0.5 font-sans text-xs text-foreground"
            style={{
              borderColor: "var(--cs-divider)",
              backgroundColor: "var(--cs-control-bg)",
            }}
          >
            {topic}
          </span>
        ))}
      </div>
    </LiquidCard>
  );
}

function CertificatePreviewFallback({
  cert,
  index,
}: {
  cert: CertificationItem;
  index: number;
}) {
  const isEven = index % 2 === 0;

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-4 select-none"
      style={{
        background: isEven
          ? "linear-gradient(135deg, rgba(234, 88, 12, 0.24) 0%, rgba(15, 23, 42, 0.86) 56%, rgba(2, 132, 199, 0.28) 100%)"
          : "linear-gradient(135deg, rgba(2, 132, 199, 0.28) 0%, rgba(15, 23, 42, 0.86) 56%, rgba(234, 88, 12, 0.24) 100%)",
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
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-0.5 font-sans text-[11px] font-semibold text-white backdrop-blur-sm">
          <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <span>{cert.shortIssuer}</span>
        </span>
        <span className="font-sans text-[11px] font-medium text-slate-300/80 tabular-nums">
          {cert.issued}
        </span>
      </div>

      {/* Stylized Credential Plaque */}
      <div className="relative z-10 my-auto rounded-xl border border-white/15 bg-black/35 p-3 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
            style={{ background: "var(--cs-btn-primary)" }}
          >
            <Award className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading text-xs font-semibold text-white sm:text-sm">
              {cert.title}
            </p>
            <p className="truncate font-sans text-[11px] text-slate-300">
              {cert.issuer}
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between font-sans text-[11px] text-slate-300/75">
        <span>{cert.category}</span>
        <span>/public/certificates/</span>
      </div>
    </div>
  );
}

function CertificateModal({
  cert,
  onClose,
}: {
  cert: CertificationItem;
  onClose: () => void;
}) {
  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useModalBack(true, onClose);

  React.useEffect(() => {
    const unlock = lockScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  if (!isClient) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${cert.title} credential viewer`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
      onClick={onClose}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        className="liquid-glass relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl p-4 sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="relative z-10 mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 font-sans text-xs font-semibold"
                style={{
                  backgroundColor: "var(--cs-pill-bg)",
                  color: "var(--cs-pill-text)",
                }}
              >
                {cert.category}
              </span>
              <span className="font-sans text-xs text-muted">
                {cert.kind} · Issued {cert.issued}
              </span>
            </div>
            <h3 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
              {cert.title}
            </h3>
            <p className="font-sans text-sm font-medium text-accent">
              {cert.issuer}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close credential viewer"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--cs-glass-border)] bg-[var(--cs-control-bg)] text-foreground transition hover:border-accent"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* View-Only Certificate Preview Stage */}
        <div
          className="relative z-10 flex max-h-[54vh] min-h-[220px] w-full flex-1 items-center justify-center overflow-hidden rounded-2xl border bg-black/30 select-none"
          style={{ borderColor: "var(--cs-divider)" }}
        >
          <SafeImage
            src={cert.image}
            alt={`${cert.title} certificate`}
            width={1600}
            height={1000}
            className="max-h-[54vh] h-full w-full object-contain select-none"
            fallback={<CertificatePreviewFallback cert={cert} index={0} />}
          />
          {/* Subtle transparent view-only shield over image */}
          <div
            aria-hidden="true"
            className="absolute inset-0 select-none"
            onContextMenu={(e) => e.preventDefault()}
          />
        </div>

        {/* Description, Topics & Optional Verification Link */}
        <div className="relative z-10 mt-4 space-y-3">
          <p className="font-sans text-sm leading-relaxed text-muted">
            {cert.description}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap gap-1.5">
              {cert.topics.map((topic) => (
                <span
                  key={topic}
                  className="rounded-lg border px-2.5 py-1 font-sans text-xs font-medium text-foreground"
                  style={{
                    borderColor: "var(--cs-divider)",
                    backgroundColor: "var(--cs-control-bg)",
                  }}
                >
                  {topic}
                </span>
              ))}
            </div>

            {cert.credentialUrl ? (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 font-sans text-xs font-semibold text-white shadow-md transition hover:scale-[1.02] sm:text-[13px]"
                style={{ background: "var(--cs-btn-primary)" }}
              >
                <span>View Credentials</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-sans text-xs text-muted">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-accent-secondary"
                  aria-hidden="true"
                />
                <span>View-Only Credential</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

