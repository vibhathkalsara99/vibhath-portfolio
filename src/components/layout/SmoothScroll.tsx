"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;

    // On mobile / coarse-pointer touch devices, use native hardware-accelerated
    // scrolling instead of running a continuous JS Lenis rAF loop.
    const isTouchOrMobile =
      window.innerWidth < 1024 ||
      window.matchMedia("(pointer: coarse)").matches;
    if (isTouchOrMobile) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    window.__portfolioLenis = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      if (window.__portfolioLenis === lenis) {
        delete window.__portfolioLenis;
      }
      lenis.destroy();
    };
  }, [reduced]);

  return null;
}

