import type Lenis from "lenis";

declare global {
  interface Window {
    __portfolioLenis?: Lenis;
  }
}

export function scrollToSection(id: string, offset = -84) {
  if (typeof window === "undefined") return;
  const target = document.getElementById(id);
  if (!target) return;

  const lenis = window.__portfolioLenis;
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.05 });
    return;
  }

  const top = target.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}

export function scrollToTop() {
  if (typeof window === "undefined") return;
  const lenis = window.__portfolioLenis;
  if (lenis) {
    lenis.scrollTo(0, { duration: 1.0 });
    return;
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

