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
const GREETING_CYCLE_MS = 2500;
const SCROLL_KEYS = ["ArrowDown", "PageDown", " ", "End", "Enter"];

type IntroStage = "loading" | "welcome";

function getTimeOfDayGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good Morning";
  if (hour >= 12 && hour < 17) return "Good Afternoon";
  return "Good Evening";
}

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
  const wordmarkFillRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);

  const [displayPct, setDisplayPct] = useState(0);
  const [statusIdx, setStatusIdx] = useState(0);
  const [stage, setStage] = useState<IntroStage>("loading");
  const [greetingIdx, setGreetingIdx] = useState(0);
  const [timeGreeting, setTimeGreeting] = useState("Good Evening");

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
      let lastPct = -1;
      let lastStatus = -1;

      const tick = (now: number) => {
        const raw = Math.min(1, (now - startTime) / LOAD_DURATION_MS);
        // Gentle blend of linear + subtle ease-out so the bar moves steadily across all 4 phrases
        const barFraction = raw * 0.72 + (1 - Math.pow(1 - raw, 2)) * 0.28;
        const pct = barFraction * 100;

        // Drive 60fps clipPath & progress bar via direct DOM refs (avoids 60fps React re-renders)
        if (wordmarkFillRef.current) {
          wordmarkFillRef.current.style.clipPath = `inset(${(100 - pct).toFixed(2)}% 0 0 0)`;
        }
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${barFraction.toFixed(4)})`;
        }

        const rounded = Math.round(pct);
        if (rounded !== lastPct) {
          lastPct = rounded;
          setDisplayPct(rounded);
        }

        const nextStatus = getStatusIndex(raw);
        if (nextStatus !== lastStatus) {
          lastStatus = nextStatus;
          setStatusIdx(nextStatus);
        }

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

  // Dynamic smooth greeting cycle on Welcome screen: Hello. -> Welcome. -> Good Morning/Afternoon/Evening.
  useEffect(() => {
    if (activeStage !== "welcome") return;
    const syncTimer = window.setTimeout(() => {
      setTimeGreeting(getTimeOfDayGreeting());
    }, 0);
    if (reduced) {
      return () => window.clearTimeout(syncTimer);
    }

    const interval = window.setInterval(() => {
      setTimeGreeting(getTimeOfDayGreeting());
      setGreetingIdx((prev) => (prev + 1) % 3);
    }, GREETING_CYCLE_MS);

    return () => {
      window.clearTimeout(syncTimer);
      window.clearInterval(interval);
    };
  }, [activeStage, reduced]);

  const greetings = ["Hello", "Welcome", timeGreeting] as const;
  const activeGreeting = greetings[greetingIdx];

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
      {/* Pure Dark Copper Slate Canvas + 0 / 1 Binary Field */}
      <IntroBinaryBackdrop />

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
              <div className="animate-terminal-enter flex w-full flex-col items-center space-y-6 text-center">
                {/* Liquid Wordmark Fill: Outlined Vibhath.Dev Filling Smoothly Upward */}
                <div className="relative select-none font-heading text-5xl leading-none font-semibold tracking-[-0.03em] sm:text-6xl md:text-7xl">
                  <span
                    aria-hidden="true"
                    style={{
                      color: "transparent",
                      WebkitTextStroke: "1.4px rgba(148, 163, 184, 0.34)",
                    }}
                  >
                    Vibhath.Dev
                  </span>
                  <span
                    ref={wordmarkFillRef}
                    className="absolute inset-0 will-change-[clip-path]"
                    style={{
                      clipPath: "inset(100% 0 0 0)",
                      filter: "drop-shadow(0 0 24px rgba(251, 146, 60, 0.24))",
                    }}
                  >
                    <span className="text-white">Vibhath</span>
                    <span
                      style={{
                        background:
                          "linear-gradient(95deg, #FB923C 0%, #38BDF8 100%)",
                        WebkitBackgroundClip: "text",
                        backgroundClip: "text",
                        color: "transparent",
                      }}
                    >
                      .Dev
                    </span>
                  </span>
                </div>

                {/* Morphing Status Text + Subtle Live Percentage */}
                <div className="flex w-full flex-col items-center space-y-2">
                  <div className="relative flex h-8 w-full items-center justify-center overflow-hidden sm:h-9">
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={statusIdx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                        className="font-sans text-sm font-medium tracking-wide text-slate-300 sm:text-base"
                      >
                        {statusText}
                        <span style={{ color: "#FB923C" }}>...</span>
                      </motion.p>
                    </AnimatePresence>
                  </div>

                  <span
                    className="font-sans text-sm font-medium tracking-normal tabular-nums"
                    style={{
                      fontFamily: "var(--font-inter), sans-serif",
                      color: "#38BDF8",
                    }}
                  >
                    {displayPct}%
                  </span>

                  {/* Compact Smooth Loading Bar Below Percentage */}
                  <div
                    role="progressbar"
                    aria-label="Loading progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={displayPct}
                    className="mt-1 h-[3px] w-44 overflow-hidden rounded-full sm:w-52"
                    style={{ backgroundColor: "rgba(148, 163, 184, 0.2)" }}
                  >
                    <span
                      ref={progressBarRef}
                      className="block h-full w-full origin-left rounded-full will-change-transform"
                      style={{
                        background:
                          "linear-gradient(90deg, #FB923C 0%, #38BDF8 100%)",
                        transform: "scaleX(0)",
                        boxShadow: "0 0 12px rgba(251, 146, 60, 0.55)",
                      }}
                    />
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
                className="flex flex-col items-center space-y-3"
              >
                <div className="relative flex min-h-[3.25rem] items-center justify-center sm:min-h-[4.75rem]">
                  <AnimatePresence mode="wait">
                    <motion.h1
                      key={activeGreeting}
                      initial={
                        reduced
                          ? { opacity: 0 }
                          : { opacity: 0, y: 14, filter: "blur(6px)" }
                      }
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={
                        reduced
                          ? { opacity: 0 }
                          : { opacity: 0, y: -14, filter: "blur(6px)" }
                      }
                      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                      className="whitespace-nowrap font-heading text-4xl leading-none font-semibold tracking-[-0.03em] text-white sm:text-6xl md:text-7xl"
                    >
                      {activeGreeting}
                      <span style={{ color: "#FB923C" }}>.</span>
                    </motion.h1>
                  </AnimatePresence>
                </div>
                <p
                  className="max-w-md text-sm leading-relaxed sm:max-w-xl sm:text-lg"
                  style={{ color: "#CBD5E1" }}
                >
                  Explore{" "}
                  <strong className="font-semibold text-white">
                    {profile.firstName}&apos;s
                  </strong>{" "}
                  developer portfolio.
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
