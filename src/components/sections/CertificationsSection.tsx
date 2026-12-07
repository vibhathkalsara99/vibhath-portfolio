"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Maximize2,
  ShieldCheck,
  X,
} from "lucide-react";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { MobileDeckPagination } from "@/components/ui/MobileDeckPagination";
import { MobileFullPageSheet } from "@/components/ui/MobileFullPageSheet";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { certifications } from "@/data/profile";
import { useModalBack } from "@/hooks/useModalBack";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSwipe } from "@/hooks/useSwipe";
import { cn } from "@/lib/cn";
import { lockScroll } from "@/lib/scrollLock";
import type {
  CertificationCategory,
  CertificationItem,
} from "@/types/portfolio";

type CertFilter = "All" | CertificationCategory;

const CERT_FILTERS: CertFilter[] = [
  "All",
  "DevOps & Cloud",
  "Web Development",
  "Web Design",
  "Networking",
  "Programming",
];

const emptySubscribe = () => () => {};

export function CertificationsSection() {
  const [activeCategory, setActiveCategory] = React.useState<CertFilter>("All");
  const [selectedCert, setSelectedCert] =
    React.useState<CertificationItem | null>(null);
  const [certDirection, setCertDirection] = React.useState<1 | -1>(1);
  const [selectedBadgeCert, setSelectedBadgeCert] =
    React.useState<CertificationItem | null>(null);
  const [canLeft, setCanLeft] = React.useState(false);
  const [canRight, setCanRight] = React.useState(true);
  const [activeIndex, setActiveIndex] = React.useState(0);

  const railRef = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const filtered =
    activeCategory === "All"
      ? certifications
      : certifications.filter((c) => c.category === activeCategory);

  const counts: Record<CertFilter, number> = {
    All: certifications.length,
    "DevOps & Cloud": 0,
    "Web Development": 0,
    "Web Design": 0,
    Networking: 0,
    Programming: 0,
  };
  for (const c of certifications) {
    counts[c.category] += 1;
  }

  const updateScrollEdges = React.useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);

    const cards = el.querySelectorAll<HTMLElement>("[data-deck-card='true']");
    if (cards.length > 0) {
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      let closest = 0;
      if (maxScroll > 0 && el.scrollLeft >= maxScroll - 4) {
        closest = cards.length - 1;
      } else {
        let minDist = Number.POSITIVE_INFINITY;
        for (let i = 0; i < cards.length; i += 1) {
          const dist = Math.abs(cards[i].offsetLeft - el.scrollLeft);
          if (dist < minDist) {
            minDist = dist;
            closest = i;
          }
        }
      }
      setActiveIndex((prev) => (prev === closest ? prev : closest));
    }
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

  const scrollToIndex = (targetIdx: number) => {
    const el = railRef.current;
    const total = filtered.length;
    if (!el || total === 0) return;
    const wrapped = ((targetIdx % total) + total) % total;
    setActiveIndex(wrapped);
    const cards = el.querySelectorAll<HTMLElement>("[data-deck-card='true']");
    const card = cards[wrapped];
    if (!card) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const targetLeft = Math.min(maxScroll, card.offsetLeft);
    el.scrollTo({
      left: targetLeft,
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
          title="Skills backed by credentials."
          description="Verified certifications, digital badges, and coursework across DevOps, networking, web development, design, and programming."
        />
      </MotionReveal>

      {/* Filter Bar + Shelf Navigation Arrows */}
      <div
        data-bg-clear="soft"
        className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
      >
        <div
          role="tablist"
          aria-label="Filter certifications by category"
          className="flex flex-wrap items-center justify-center gap-2 sm:justify-start"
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
                onClick={() => {
                  setActiveCategory(cat);
                  setActiveIndex(0);
                }}
                className={cn(
                  "relative shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium whitespace-nowrap transition-colors sm:text-[13px]",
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
        <div className="hidden items-center gap-2 sm:flex">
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
      <div>
        <div
          ref={railRef}
          onScroll={updateScrollEdges}
          className="no-scrollbar -mt-2 snap-x snap-mandatory overflow-x-auto pt-2 pb-3"
        >
          <AnimatePresence
            mode="wait"
            initial={false}
            onExitComplete={() => {
              railRef.current?.scrollTo({ left: 0, behavior: "auto" });
              requestAnimationFrame(updateScrollEdges);
            }}
          >
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.09, ease: [0.22, 1, 0.36, 1] }}
              onAnimationComplete={updateScrollEdges}
              className="flex w-max items-stretch gap-5"
            >
              {filtered.map((cert, idx) => (
                <motion.div
                  key={cert.id}
                  data-deck-card="true"
                  initial={
                    reduced ? false : { opacity: 0, y: 8, scale: 0.99 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.2,
                    delay: reduced ? 0 : Math.min(idx * 0.025, 0.08),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex w-[calc(100vw-2rem)] shrink-0 snap-center sm:w-[410px] sm:snap-start lg:w-[440px]"
                >
                  <CertificationCard
                    cert={cert}
                    index={idx}
                    onInspect={() => setSelectedCert(cert)}
                    onViewBadge={
                      cert.badge ? () => setSelectedBadgeCert(cert) : undefined
                    }
                  />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <MobileDeckPagination
          activeIndex={activeIndex}
          total={filtered.length}
          label="certificate"
          onPrev={() => scrollToIndex(activeIndex - 1)}
          onNext={() => scrollToIndex(activeIndex + 1)}
          onSelect={scrollToIndex}
          className="mt-3"
        />
      </div>

      {/* View-Only Credential Inspector Modal */}
      {selectedCert ? (
        <CertificateModal
          cert={selectedCert}
          direction={certDirection}
          onClose={() => setSelectedCert(null)}
          onPrev={
            filtered.length > 1
              ? () => {
                  const curr = filtered.findIndex(
                    (c) => c.id === selectedCert.id
                  );
                  const nextIdx =
                    ((curr === -1 ? 0 : curr) - 1 + filtered.length) %
                    filtered.length;
                  setCertDirection(-1);
                  setSelectedCert(filtered[nextIdx]);
                }
              : undefined
          }
          onNext={
            filtered.length > 1
              ? () => {
                  const curr = filtered.findIndex(
                    (c) => c.id === selectedCert.id
                  );
                  const nextIdx =
                    ((curr === -1 ? 0 : curr) + 1) % filtered.length;
                  setCertDirection(1);
                  setSelectedCert(filtered[nextIdx]);
                }
              : undefined
          }
        />
      ) : null}

      {/* Digital Badge Popup Modal */}
      {selectedBadgeCert ? (
        <BadgeModal
          cert={selectedBadgeCert}
          onClose={() => setSelectedBadgeCert(null)}
        />
      ) : null}
    </div>
  );
}

interface CertificationCardProps {
  cert: CertificationItem;
  index: number;
  onInspect: () => void;
  onViewBadge?: () => void;
}

function CertificationCard({
  cert,
  index,
  onInspect,
  onViewBadge,
}: CertificationCardProps) {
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
        <div className="space-y-1.5 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 sm:justify-between">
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

      {/* Topic Chips + Optional View Badge Button */}
      <div
        className="mt-4 flex flex-col items-center justify-between gap-2.5 border-t pt-3.5 sm:flex-row sm:items-end"
        style={{ borderColor: "var(--cs-divider)" }}
      >
        <div className="flex flex-wrap justify-center gap-1.5 sm:justify-start">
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

        {onViewBadge ? (
          <button
            type="button"
            onClick={onViewBadge}
            className="group inline-flex shrink-0 cursor-pointer items-center gap-1 py-0.5 font-sans text-xs font-semibold whitespace-nowrap text-accent underline-offset-4 transition hover:underline"
          >
            <span>View Badge</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        ) : null}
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
  direction = 1,
  onClose,
  onPrev,
  onNext,
}: {
  cert: CertificationItem;
  direction?: 1 | -1;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [copiedCode, setCopiedCode] = React.useState(false);
  const copyTimerRef = React.useRef<number | null>(null);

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
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [onClose]);

  const swipe = useSwipe({
    onSwipeLeft: () => onNext?.(),
    onSwipeRight: () => onPrev?.(),
  });

  const handleCopyCode = async () => {
    if (!cert.verificationCode) return;
    try {
      await navigator.clipboard.writeText(cert.verificationCode);
      setCopiedCode(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedCode(false);
      }, 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  if (!isClient) return null;

  return createPortal(
    <>
      {/* ==================== MOBILE SEPARATE SCROLLABLE PAGE (< sm) ==================== */}
      <MobileFullPageSheet
        ariaLabel={`${cert.title} credential viewer`}
        onClose={onClose}
        closeLabel="Close credential viewer"
        resetKey={cert.id}
        direction={direction}
        swipeHandlers={swipe}
        onPrev={onPrev}
        onNext={onNext}
        prevLabel="Previous certificate"
        nextLabel="Next certificate"
        onContextMenu={(e) => e.preventDefault()}
      >
        <div className="flex flex-col items-center gap-5 text-center">
          {/* Header */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span
                className="rounded-full px-3 py-1 font-sans text-xs font-semibold"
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

            <h3 className="font-heading text-2xl leading-tight font-semibold text-foreground">
              {cert.title}
            </h3>

            <p className="font-sans text-sm font-medium text-accent">
              {cert.issuer}
            </p>
          </div>

          {/* Full-Width View-Only Certificate Image */}
          <div
            className="relative w-full overflow-hidden border bg-black/30 select-none"
            style={{ borderColor: "var(--cs-divider)" }}
          >
            <SafeImage
              src={cert.image}
              alt={`${cert.title} certificate`}
              width={1600}
              height={1000}
              className="h-auto w-full object-contain select-none"
              fallback={<CertificatePreviewFallback cert={cert} index={0} />}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 select-none"
              onContextMenu={(e) => e.preventDefault()}
            />
          </div>

          {/* Description */}
          <p className="font-sans text-sm leading-relaxed text-muted">
            {cert.description}
          </p>

          {/* Topic Chips */}
          <div className="flex flex-wrap justify-center gap-1.5">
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

          {/* Verification Code & Credentials Button */}
          <div className="flex w-full flex-col items-center gap-2.5 pt-1">
            {cert.verificationCode ? (
              <button
                type="button"
                onClick={handleCopyCode}
                aria-label={
                  copiedCode
                    ? "Verification code copied"
                    : `Copy verification code ${cert.verificationCode}`
                }
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 font-sans text-xs font-medium text-foreground transition hover:border-accent"
                style={{
                  borderColor: "var(--cs-glass-border)",
                  backgroundColor: "var(--cs-control-bg)",
                }}
              >
                <span className="text-muted">Verification Code:</span>
                <span className="font-semibold tracking-wide text-foreground">
                  {cert.verificationCode}
                </span>
                {copiedCode ? (
                  <Check
                    className="h-3.5 w-3.5 text-emerald-500"
                    aria-hidden="true"
                  />
                ) : (
                  <Copy
                    className="h-3.5 w-3.5 text-muted"
                    aria-hidden="true"
                  />
                )}
              </button>
            ) : null}

            {cert.credentialUrl ? (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-3 font-sans text-xs font-semibold text-white shadow-md"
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
      </MobileFullPageSheet>

      {/* ==================== DESKTOP CREDENTIAL MODAL (sm+ untouched) ==================== */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${cert.title} credential viewer`}
        className="modal-backdrop-enter fixed inset-0 z-50 hidden items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:flex sm:p-6"
        onClick={onClose}
        onContextMenu={(e) => e.preventDefault()}
      >
      <div
        className="liquid-glass modal-panel-enter relative flex max-h-[90svh] w-full max-w-5xl flex-col overflow-y-auto rounded-xl p-4 sm:p-6"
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
          className="relative z-10 flex max-h-[54vh] min-h-[220px] w-full flex-1 items-center justify-center overflow-hidden border bg-black/30 select-none"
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

            <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
              {cert.verificationCode ? (
                <button
                  type="button"
                  onClick={handleCopyCode}
                  aria-label={
                    copiedCode
                      ? "Verification code copied"
                      : `Copy verification code ${cert.verificationCode}`
                  }
                  className="inline-flex max-w-full shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 font-sans text-xs font-medium text-foreground transition hover:border-accent sm:gap-2 sm:px-3.5 sm:py-2.5 sm:text-[13px]"
                  style={{
                    borderColor: "var(--cs-glass-border)",
                    backgroundColor: "var(--cs-control-bg)",
                  }}
                >
                  <span className="text-muted">Verification Code:</span>
                  <span className="font-semibold tracking-wide text-foreground">
                    {cert.verificationCode}
                  </span>
                  {copiedCode ? (
                    <Check
                      className="h-3.5 w-3.5 text-emerald-500"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy
                      className="h-3.5 w-3.5 text-muted"
                      aria-hidden="true"
                    />
                  )}
                </button>
              ) : null}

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
      </div>
      </div>
    </>,
    document.body
  );
}

function BadgeModal({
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
    <>
      {/* ==================== MOBILE SEPARATE SCROLLABLE PAGE (< sm) ==================== */}
      <MobileFullPageSheet
        ariaLabel={`${cert.title} digital badge`}
        onClose={onClose}
        closeLabel="Close badge viewer"
        resetKey={cert.id}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="space-y-2">
            <span
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 font-sans text-xs font-semibold"
              style={{
                backgroundColor: "var(--cs-pill-bg)",
                color: "var(--cs-pill-text)",
              }}
            >
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Digital Badge</span>
            </span>
            <h3 className="font-heading text-2xl leading-tight font-semibold text-foreground">
              {cert.title}
            </h3>
            <p className="font-sans text-sm font-medium text-accent">
              {cert.issuer}
            </p>
          </div>

          <div
            className="relative flex aspect-square w-full max-w-sm items-center justify-center overflow-hidden border p-6 select-none"
            style={{
              borderColor: "var(--cs-divider)",
              background:
                "radial-gradient(circle at 50% 42%, rgba(234, 88, 12, 0.16) 0%, var(--cs-control-bg) 70%)",
            }}
          >
            <SafeImage
              src={cert.badge ?? ""}
              alt={`${cert.title} digital badge`}
              width={640}
              height={640}
              className="h-full w-full object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.32)] select-none"
              fallback={<BadgePreviewFallback cert={cert} />}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 select-none"
              onContextMenu={(e) => e.preventDefault()}
            />
          </div>

          <span className="font-sans text-xs text-muted tabular-nums">
            {cert.shortIssuer} · Issued {cert.issued}
          </span>

          {cert.credentialUrl ? (
            <a
              href={cert.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full max-w-sm items-center justify-center gap-1.5 rounded-xl px-4 py-3 font-sans text-xs font-semibold text-white shadow-md"
              style={{ background: "var(--cs-btn-primary)" }}
            >
              <span>View Credentials</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </MobileFullPageSheet>

      {/* ==================== DESKTOP BADGE MODAL (sm+ untouched) ==================== */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${cert.title} digital badge`}
        className="modal-backdrop-enter fixed inset-0 z-50 hidden items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:flex sm:p-6"
        onClick={onClose}
        onContextMenu={(e) => e.preventDefault()}
      >
      <div
        className="liquid-glass modal-panel-enter relative flex max-h-[90svh] w-full max-w-md flex-col overflow-y-auto rounded-xl p-4 sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="relative z-10 mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-sans text-[11px] font-semibold"
              style={{
                backgroundColor: "var(--cs-pill-bg)",
                color: "var(--cs-pill-text)",
              }}
            >
              <Award className="h-3 w-3" aria-hidden="true" />
              <span>Digital Badge</span>
            </span>
            <h3 className="font-heading text-lg leading-snug font-semibold text-foreground sm:text-xl">
              {cert.title}
            </h3>
            <p className="font-sans text-xs font-medium text-accent sm:text-[13px]">
              {cert.issuer}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close badge viewer"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--cs-glass-border)] bg-[var(--cs-control-bg)] text-foreground transition hover:border-accent"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Badge Showcase Stage */}
        <div
          className="relative z-10 flex aspect-square w-full items-center justify-center overflow-hidden border p-5 select-none"
          style={{
            borderColor: "var(--cs-divider)",
            background:
              "radial-gradient(circle at 50% 42%, rgba(234, 88, 12, 0.16) 0%, var(--cs-control-bg) 70%)",
          }}
        >
          <SafeImage
            src={cert.badge ?? ""}
            alt={`${cert.title} digital badge`}
            width={640}
            height={640}
            className="h-full w-full object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.32)] select-none"
            fallback={<BadgePreviewFallback cert={cert} />}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 select-none"
            onContextMenu={(e) => e.preventDefault()}
          />
        </div>

        {/* Footer Meta + Optional Verification Link */}
        <div className="relative z-10 mt-4 flex items-center justify-between gap-3">
          <span className="font-sans text-xs text-muted tabular-nums">
            {cert.shortIssuer} · Issued {cert.issued}
          </span>

          {cert.credentialUrl ? (
            <a
              href={cert.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 font-sans text-xs font-semibold text-white shadow-md transition hover:scale-[1.02]"
              style={{ background: "var(--cs-btn-primary)" }}
            >
              <span>View Credentials</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
      </div>
    </>,
    document.body
  );
}

function BadgePreviewFallback({ cert }: { cert: CertificationItem }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-center">
      <div
        className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-accent/40 text-white shadow-lg"
        style={{ background: "var(--cs-btn-primary)" }}
      >
        <Award className="h-11 w-11" aria-hidden="true" />
      </div>
      <div className="space-y-1 px-4">
        <p className="font-heading text-sm font-semibold text-foreground">
          {cert.shortIssuer} Verified Badge
        </p>
        <p className="font-sans text-xs text-muted">
          Drop badge image at{" "}
          <span className="font-medium text-foreground">
            /public{cert.badge}
          </span>
        </p>
      </div>
    </div>
  );
}

