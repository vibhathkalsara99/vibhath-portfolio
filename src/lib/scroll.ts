import type Lenis from "lenis";

declare global {
  interface Window {
    __portfolioLenis?: Lenis;
  }
}

export function scrollToSection(id: string, explicitOffset?: number) {
  if (typeof window === "undefined") return;

  if (id === "home" && explicitOffset === undefined) {
    scrollToTop();
    return;
  }

  const target = document.getElementById(id);
  if (!target) return;

  const header = document.querySelector("header");
  const navHeight = header ? Math.ceil(header.getBoundingClientRect().height) : 76;
  const usableHeight = window.innerHeight - navHeight;
  const rect = target.getBoundingClientRect();

  // Smart centering: if the section fits within the viewport below the navbar,
  // center it vertically; otherwise align its top cleanly below the navbar.
  let offset: number;
  if (explicitOffset !== undefined) {
    offset = explicitOffset;
  } else if (rect.height < usableHeight - 16) {
    const verticalPad = Math.round((usableHeight - rect.height) / 2);
    offset = -(navHeight + verticalPad);
  } else {
    offset = -(navHeight + 16);
  }

  const rawTop = rect.top + window.scrollY + offset;
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const clampedTop = Math.min(maxScroll, Math.max(0, rawTop));

  const lenis = window.__portfolioLenis;
  if (lenis) {
    lenis.scrollTo(clampedTop, { duration: 1.05 });
    return;
  }

  window.scrollTo({ top: clampedTop, behavior: "smooth" });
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
