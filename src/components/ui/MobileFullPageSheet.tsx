"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

interface MobileFullPageSheetProps {
  ariaLabel: string;
  onClose: () => void;
  closeLabel?: string;
  /** Optional reset key (e.g., current slide index) that triggers smooth directional transition & scrolls to top. */
  resetKey?: string | number;
  /** Direction of navigation (+1 = Next, -1 = Previous) for smooth horizontal glide transitions. */
  direction?: 1 | -1;
  /** Optional swipe handlers from `useSwipe`. */
  swipeHandlers?: React.HTMLAttributes<HTMLDivElement>;
  /** Optional prev/next pagination controls shown once scrolled to the bottom. */
  onPrev?: () => void;
  onNext?: () => void;
  prevLabel?: string;
  nextLabel?: string;
  onContextMenu?: React.MouseEventHandler<HTMLDivElement>;
  children: React.ReactNode;
}

/**
 * Shared mobile-only (`sm:hidden`) separate full-viewport scrollable page shell
 * matching the Projects mobile detail view:
 * - No enclosing fixed card container; content flows cleanly on `bg-background`.
 * - Sticky top-right circular Close button with native mobile safe-area top margin.
 * - Native bottom & side safe-area margins for mobile status bars & navigation buttons.
 * - Optional Prev/Next circular arrow buttons that appear once scrolled to the bottom.
 */
export function MobileFullPageSheet({
  ariaLabel,
  onClose,
  closeLabel = "Close",
  resetKey,
  direction = 1,
  swipeHandlers,
  onPrev,
  onNext,
  prevLabel = "Previous",
  nextLabel = "Next",
  onContextMenu,
  children,
}: MobileFullPageSheetProps) {
  const scrollBodyRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [showBottomNav, setShowBottomNav] = React.useState(false);
  const reduced = useReducedMotion();

  const hasNav = Boolean(onPrev && onNext);

  const updateBottomVisibility = React.useCallback(() => {
    const el = scrollBodyRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 12) {
      setShowBottomNav(true);
      return;
    }
    const distanceFromBottom = maxScroll - el.scrollTop;
    const threshold = Math.min(40, maxScroll * 0.45);
    setShowBottomNav(el.scrollTop > 4 && distanceFromBottom <= threshold);
  }, []);

  React.useEffect(() => {
    if (!hasNav) return;
    const scroller = scrollBodyRef.current;
    const content = contentRef.current;
    if (!scroller) return;

    const rafId = window.requestAnimationFrame(updateBottomVisibility);
    scroller.addEventListener("scroll", updateBottomVisibility, {
      passive: true,
    });
    window.addEventListener("resize", updateBottomVisibility);

    let observer: ResizeObserver | null = null;
    if (content && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateBottomVisibility);
      observer.observe(content);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      scroller.removeEventListener("scroll", updateBottomVisibility);
      window.removeEventListener("resize", updateBottomVisibility);
      observer?.disconnect();
    };
  }, [hasNav, resetKey, updateBottomVisibility]);

  React.useEffect(() => {
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
    if (!hasNav) return;
    const rafId = window.requestAnimationFrame(updateBottomVisibility);
    return () => window.cancelAnimationFrame(rafId);
  }, [hasNav, resetKey, updateBottomVisibility]);

  const handlePrev = () => {
    setShowBottomNav(false);
    onPrev?.();
  };

  const handleNext = () => {
    setShowBottomNav(false);
    onNext?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onContextMenu={onContextMenu}
      className="modal-backdrop-enter fixed inset-0 z-50 h-dvh bg-background sm:hidden"
      {...swipeHandlers}
    >
      <div
        ref={scrollBodyRef}
        data-lenis-prevent
        className="h-full w-full overflow-x-hidden overflow-y-auto overscroll-contain"
      >
        <div className="flex min-h-full flex-col">
          {/* Sticky Top-Right Circular Close Button (Safe-Area Top & Side Margins) */}
          <div
            className="pointer-events-none sticky top-0 z-20 flex items-center justify-end"
            style={{
              paddingTop: "calc(env(safe-area-inset-top, 0px) + 1.5rem)",
              paddingRight: "calc(env(safe-area-inset-right, 0px) + 1.25rem)",
              paddingLeft: "calc(env(safe-area-inset-left, 0px) + 1.25rem)",
              paddingBottom: "0.5rem",
            }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="liquid-glass liquid-glass-interactive pointer-events-auto inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-foreground shadow-md"
              style={{ backgroundColor: "var(--cs-nav-bg)" }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Page Content (Safe-Area Side & Bottom Margins) */}
          <div
            ref={contentRef}
            className="mx-auto flex w-full max-w-xl flex-1 flex-col pt-3"
            style={{
              paddingLeft: "calc(env(safe-area-inset-left, 0px) + 1.5rem)",
              paddingRight: "calc(env(safe-area-inset-right, 0px) + 1.5rem)",
              paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 3.75rem)",
            }}
          >
            {resetKey !== undefined ? (
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                <motion.div
                  key={resetKey}
                  custom={direction}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * 26, scale: 0.985 }
                  }
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, x: -direction * 26, scale: 0.985 }
                  }
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-1 flex-col"
                >
                  {children}
                </motion.div>
              </AnimatePresence>
            ) : (
              children
            )}

            {hasNav ? (
              <div
                aria-hidden={!showBottomNav}
                className={cn(
                  "mt-auto flex items-center justify-center gap-4 pt-10 transition-all duration-300 ease-out",
                  showBottomNav
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-3 opacity-0"
                )}
              >
                <button
                  type="button"
                  onClick={handlePrev}
                  tabIndex={showBottomNav ? 0 : -1}
                  aria-label={prevLabel}
                  className="liquid-glass liquid-glass-interactive inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-foreground shadow-md"
                  style={{ backgroundColor: "var(--cs-nav-bg)" }}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  tabIndex={showBottomNav ? 0 : -1}
                  aria-label={nextLabel}
                  className="liquid-glass liquid-glass-interactive inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-foreground shadow-md"
                  style={{ backgroundColor: "var(--cs-nav-bg)" }}
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

