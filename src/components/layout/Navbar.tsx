"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { SECTIONS } from "@/config/site";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useModalBack } from "@/hooks/useModalBack";
import { cn } from "@/lib/cn";
import { scrollToSection } from "@/lib/scroll";
import { lockScroll } from "@/lib/scrollLock";
import type { SectionId } from "@/types/portfolio";

export function Navbar() {
  const [active, setActive] = useState<SectionId>("home");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const pendingMobileSectionRef = useRef<SectionId | null>(null);

  // Track which section is centered in the viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id as SectionId);
          }
        }
      },
      { rootMargin: "-42% 0px -52% 0px" }
    );

    for (const section of SECTIONS) {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    }

    return () => observer.disconnect();
  }, []);

  // Update scrolled elevation & GPU-composited reading progress hairline
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, y / max));

      setScrolled(y > 16);
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useModalBack(menuOpen, () => setMenuOpen(false));

  // Lock background scroll & support Escape when mobile drawer is open
  useEffect(() => {
    if (!menuOpen) return;
    const unlock = lockScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  // Scroll to the tapped mobile drawer section after scroll lock releases and
  // useModalBack's history.back() settles (prevents stopped Lenis / scroll restoration conflicts).
  useEffect(() => {
    if (menuOpen || !pendingMobileSectionRef.current) return;

    const targetId = pendingMobileSectionRef.current;
    pendingMobileSectionRef.current = null;

    let rafId = 0;
    const timer = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(() => {
        window.__portfolioLenis?.start();
        window.__portfolioLenis?.resize();
        scrollToSection(targetId);
      });
    }, 60);

    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(rafId);
    };
  }, [menuOpen]);

  const handleNavigate = (event: React.MouseEvent, id: SectionId) => {
    event.preventDefault();
    setActive(id);
    setMenuOpen(false);
    scrollToSection(id);
  };

  const handleMobileNavigate = (event: React.MouseEvent, id: SectionId) => {
    event.preventDefault();
    setActive(id);
    pendingMobileSectionRef.current = id;
    setMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3 pb-2 sm:px-6 sm:pt-4">
        <nav
          aria-label="Primary navigation"
          className={cn(
            "liquid-glass relative mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full px-4 py-2.5 transition-all duration-300 sm:px-6",
            scrolled && "shadow-xl"
          )}
          style={{ backgroundColor: "var(--cs-nav-bg)" }}
        >
          {/* Brand Wordmark (Matches Intro Curtain Vibhath.Dev Logo) */}
          <a
            href="#home"
            onClick={(event) => handleNavigate(event, "home")}
            className="relative z-10 flex min-w-0 items-center text-foreground transition-opacity hover:opacity-90"
          >
            <span className="font-heading truncate text-lg font-semibold tracking-[-0.03em] sm:text-xl">
              Vibhath
              <span className="copper-gradient-text">.Dev</span>
            </span>
          </a>

          {/* Desktop Scroll-Spy Links with Sliding Active Pill */}
          <div className="relative z-10 hidden items-center gap-0.5 lg:flex">
            {SECTIONS.map((section) => {
              const isActive = active === section.id;

              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={(event) => handleNavigate(event, section.id)}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors",
                    isActive
                      ? "text-foreground"
                      : "text-muted hover:bg-[var(--cs-hover-bg)] hover:text-foreground"
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 -z-10 rounded-full border border-[var(--cs-pill-border)]"
                      style={{ backgroundColor: "var(--cs-pill-bg)" }}
                    />
                  ) : null}
                  {section.label}
                </a>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="relative z-10 flex shrink-0 items-center gap-2">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--cs-glass-border)] bg-[var(--cs-control-bg)] text-foreground transition hover:border-accent lg:hidden"
            >
              {menuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Bottom Reading Progress Hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 bottom-0 h-[2px] overflow-hidden rounded-full"
          >
            <span
              ref={progressRef}
              className="block h-full w-full origin-left"
              style={{
                background: "var(--cs-accent-grad)",
                transform: "scaleX(0)",
              }}
            />
          </span>
        </nav>
      </header>

      {/* Mobile Full-Screen Liquid-Glass Drawer */}
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            data-lenis-prevent
            className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-background/95 p-5 backdrop-blur-2xl lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div className="flex items-center justify-between">
              <span className="font-heading text-lg font-semibold tracking-[-0.03em] text-foreground">
                Vibhath
                <span className="copper-gradient-text">.Dev</span>
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--cs-glass-border)] bg-[var(--cs-control-bg)] text-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav className="my-auto flex flex-col gap-2">
              {SECTIONS.map((section, idx) => {
                const isActive = active === section.id;
                return (
                  <motion.a
                    key={section.id}
                    href={`#${section.id}`}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.035 }}
                    onClick={(event) => handleMobileNavigate(event, section.id)}
                    className={cn(
                      "liquid-glass flex items-center justify-between rounded-2xl px-4 py-3.5 text-base font-medium",
                      isActive ? "border-accent text-foreground" : "text-muted"
                    )}
                  >
                    <span className="font-heading">{section.label}</span>
                    <span className="font-sans text-xs font-medium text-accent">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </motion.a>
                );
              })}
            </nav>

            <div className="flex items-center justify-between border-t pt-4 font-sans text-xs font-medium text-muted" style={{ borderColor: "var(--cs-divider)" }}>
              <span>COPPER SLATE</span>
              <ThemeToggle />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
