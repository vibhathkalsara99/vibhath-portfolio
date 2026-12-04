"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { IntroBinaryBackdrop } from "@/components/layout/IntroBinaryBackdrop";
import { useIntro } from "@/components/providers/IntroProvider";
import { profile } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { lockScroll } from "@/lib/scrollLock";

const EXIT_MS = 1000;
const QUIET_MS = 260;
const MAX_HOLD_MS = 2200;
const LOAD_START_DELAY_MS = 500;
const LOAD_DURATION_MS = 5600;
const HOLD_AT_FULL_MS = 650;
const SCROLL_KEYS = ["ArrowDown", "PageDown", " ", "End", "Enter"];

type IntroStage = "loading" | "welcome";

const STATUS_SEQUENCE = [
  "Initializing",
  "Profile detected",
  "Preparing",
  "Launching",
] as const;

function getStatusIndex(rawFraction: number): number {
  const index = Math.floor(rawFraction * STATUS_SEQUENCE.length);
  return Math.min(STATUS_SEQUENCE.length - 1, Math.max(0, index));
}

/**
 * Swallows residual trackpad scroll inertia immediately after the curtain closes
 * so a fast scroll flick never overshoots the Hero section.
 */
function holdAtTop() {
  if (typeof window === "undefined") return;
  window.scrollTo(0, 0);
  window.__portfolioLenis?.scrollTo(0, { immediate: true });

  let quietTimer = 0;
  let capTimer = 0;

  const release = () => {
    window.removeEventListener("wheel", block);
    window.removeEventListener("touchmove", block);
    window.removeEventListener("keydown", onKey);
    window.clearTimeout(quietTimer);
    window.clearTimeout(capTimer);
  };

  const block = (event: Event) => {
    event.preventDefault();
    window.clearTimeout(quietTimer);
    quietTimer = window.setTimeout(release, QUIET_MS);
  };

  const onKey = (event: KeyboardEvent) => {
    if (SCROLL_KEYS.includes(event.key) && event.repeat) {
      block(event);
    }
  };

  window.addEventListener("wheel", block, { passive: false });
  window.addEventListener("touchmove", block, { passive: false });
  window.addEventListener("keydown", onKey);

  quietTimer = window.setTimeout(release, QUIET_MS);
  capTimer = window.setTimeout(release, MAX_HOLD_MS);
}

export function IntroOverlay() {
  const { introOpen } = useIntro();

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.history.scrollRestoration = "manual";
    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
    window.scrollTo(0, 0);
  }, []);

  return introOpen ? <IntroCurtainScreen /> : null;
}

function IntroCurtainScreen() {
  const { introLeaving, startLeaving, finishClose } = useIntro();
  const reduced = useReducedMotion();
  const exitingRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);

  const [progress, setProgress] = useState(0);
  const [statusIdx, setStatusIdx] = useState(0);
  const [stage, setStage] = useState<IntroStage>("loading");

  const enterPortfolio = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    window.scrollTo(0, 0);
    startLeaving();

    window.setTimeout(
      () => {
        finishClose();
        holdAtTop();
      },
      reduced ? 0 : EXIT_MS
    );
  }, [finishClose, reduced, startLeaving]);

  // Act 1: Evenly paced 60fps progress + equal dwell time per status message (~1.4s each)
  useEffect(() => {
    if (reduced) return;

    let rafId = 0;
    let handoffTimer = 0;

    const startTimer = window.setTimeout(() => {
      const startTime = performance.now();

      const tick = (now: number) => {
        const raw = Math.min(1, (now - startTime) / LOAD_DURATION_MS);
        // Gentle blend of linear + subtle ease-out so the bar moves steadily across all 4 phrases
        const barFraction = raw * 0.72 + (1 - Math.pow(1 - raw, 2)) * 0.28;
        setProgress(barFraction * 100);
        setStatusIdx(getStatusIndex(raw));

        if (raw < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          handoffTimer = window.setTimeout(() => {
            setStage("welcome");
          }, HOLD_AT_FULL_MS);
        }
      };

      rafId = requestAnimationFrame(tick);
    }, LOAD_START_DELAY_MS);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(handoffTimer);
      cancelAnimationFrame(rafId);
    };
  }, [reduced]);

  // Lock background scroll while curtain is mounted
  useEffect(() => {
    const unlock = lockScroll();
    return unlock;
  }, []);

  const activeStage: IntroStage = reduced ? "welcome" : stage;

  // Keyboard shortcuts: Enter, ArrowDown, PageDown, Space, Escape
  useEffect(() => {
    if (introLeaving) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (["Enter", "ArrowDown", "PageDown", " ", "Escape"].includes(event.key)) {
        event.preventDefault();
        if (activeStage === "loading" && event.key !== "Escape") {
          setStage("welcome");
          return;
        }
        enterPortfolio();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeStage, enterPortfolio, introLeaving]);

  const statusText = STATUS_SEQUENCE[statusIdx];
  const displayPct = Math.round(progress);

  return (
    <div
      data-intro-curtain="open"
      role="dialog"
      aria-modal="true"
      aria-label={`Welcome to ${profile.firstName}'s workspace`}
      onWheel={(event) => {
        if (activeStage === "welcome" && event.deltaY > 8) {
          enterPortfolio();
        }
      }}
      onTouchStart={(event) => {
        touchStartYRef.current = event.touches[0]?.clientY ?? null;
      }}
      onTouchMove={(event) => {
        const startY = touchStartYRef.current;
        const currentY = event.touches[0]?.clientY;
        if (
          activeStage === "welcome" &&
          startY !== null &&
          currentY !== undefined &&
          startY - currentY > 40
        ) {
          touchStartYRef.current = null;
          enterPortfolio();
        }
      }}
      className={cn(
        "intro-curtain fixed inset-0 z-[100] flex items-center justify-center overflow-clip px-4 py-8 sm:px-8",
        introLeaving && "intro-curtain-leaving pointer-events-none"
      )}
      style={
        {
          backgroundColor: "#070B0F",
          color: "#F1F5F9",
          borderBottom: "1px solid rgba(251, 146, 60, 0.35)",
          "--cs-glass-bg": "rgba(13, 19, 27, 0.84)",
          "--cs-glass-border": "rgba(226, 232, 240, 0.14)",
          "--cs-specular": "rgba(255, 237, 213, 0.16)",
          "--cs-glare": "rgba(251, 146, 60, 0.10)",
          "--cs-shadow": "0 24px 56px -16px rgba(0, 0, 0, 0.85)",
        } as React.CSSProperties
      }
    >
      {/* Always-dark Copper Slate Atmospheric Glow */}
      <div
        aria-hidden="true"
        className="animate-orb-a pointer-events-none absolute -top-24 left-8 h-80 w-80 rounded-full opacity-30 blur-3xl"
        style={{ background: "#EA580C" }}
      />
      <div
        aria-hidden="true"
        className="animate-orb-b pointer-events-none absolute -right-12 -bottom-24 h-96 w-96 rounded-full opacity-25 blur-3xl"
        style={{ background: "#0284C7" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: "radial-gradient(#94A3B8 0.8px, transparent 0.8px)",
          backgroundSize: "24px 24px",
        }}
      />
      <IntroBinaryBackdrop />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(115% 88% at 50% 50%, transparent 52%, rgba(0, 0, 0, 0.58) 100%)",
        }}
      />

      {/* Two-Act Animated Curtain Stage */}
      <div className="relative z-10 flex w-full max-w-2xl items-center justify-center">
        <AnimatePresence mode="wait">
          {activeStage === "loading" ? (
            /* ACT 1: Outer motion.div owns ONLY exit (never collides with CSS entrance fill-mode) */
            <motion.div
              key="loading-act"
              initial={false}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.96 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-xl"
            >
              <div className="animate-terminal-enter flex w-full flex-col items-center space-y-5 text-center">
                {/* Smooth Morphing Status Text */}
                <div className="relative flex h-10 w-full items-center justify-center overflow-hidden sm:h-11">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={statusIdx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      className="font-heading text-lg font-semibold tracking-[-0.02em] text-white sm:text-xl md:text-2xl"
                    >
                      {statusText}
                      <span style={{ color: "#FB923C" }}>...</span>
                    </motion.p>
                  </AnimatePresence>
                </div>

                {/* Luminous Copper-to-Steel Progress Bar */}
                <div className="w-full max-w-md space-y-3">
                  <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full w-full origin-left rounded-full will-change-transform"
                      style={{
                        transform: `scaleX(${(progress / 100).toFixed(4)})`,
                        background:
                          "linear-gradient(90deg, #EA580C 0%, #FB923C 55%, #38BDF8 100%)",
                        boxShadow: "0 0 18px rgba(251, 146, 60, 0.55)",
                      }}
                    />
                  </div>

                  {/* Centered Live Percentage */}
                  <div className="flex items-center justify-center font-sans text-xs">
                    <span
                      className="tabular-nums font-semibold tracking-wider"
                      style={{ color: "#38BDF8" }}
                    >
                      {String(displayPct).padStart(2, "0")}%
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* ACT 2: Clean Centered Vibhath.Dev + Welcome + Scroll Cue */
            <motion.div
              key="welcome-act"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center space-y-6 text-center"
            >
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  delay: 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="font-heading text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl"
                style={{ textShadow: "0 0 32px rgba(251, 146, 60, 0.25)" }}
              >
                Vibhath
                <span
                  style={{
                    background: "linear-gradient(95deg, #FB923C 0%, #38BDF8 100%)",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  .Dev
                </span>
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.16,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="space-y-3"
              >
                <h1 className="font-heading text-5xl leading-none font-semibold tracking-[-0.03em] text-white sm:text-7xl">
                  Hello<span style={{ color: "#FB923C" }}>.</span>
                </h1>
                <p
                  className="text-sm leading-relaxed sm:text-lg"
                  style={{ color: "#CBD5E1" }}
                >
                  Welcome to{" "}
                  <strong className="font-semibold text-white">
                    {profile.firstName}&apos;s
                  </strong>{" "}
                  developer workspace.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  delay: 0.32,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="pt-2"
              >
                <button
                  type="button"
                  onClick={enterPortfolio}
                  className="group inline-flex cursor-pointer items-center gap-3 rounded-full px-5 py-3 text-xs font-medium transition hover:scale-[1.04] sm:text-sm"
                  style={{
                    backgroundColor: "rgba(234, 88, 12, 0.18)",
                    border: "1px solid rgba(251, 146, 60, 0.45)",
                    color: "#FDBA74",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-6 w-4 justify-center rounded-full border border-current pt-1 opacity-90"
                  >
                    <span className="animate-wheel-drop h-1.5 w-1 rounded-full bg-current" />
                  </span>
                  <span>Scroll to explore</span>
                  <ArrowDown
                    className="h-4 w-4 transition-transform group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
