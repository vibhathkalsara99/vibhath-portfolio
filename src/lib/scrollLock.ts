let activeLocks = 0;

/**
 * Reference-counted document scroll lock that coordinates with Lenis smooth scroll.
 * Locks both <html> and <body> so no scrollbar flashes during modals or curtains.
 */
export function lockScroll(): () => void {
  if (typeof document === "undefined") return () => {};

  let released = false;
  activeLocks += 1;

  if (activeLocks === 1) {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.__portfolioLenis?.stop();
  }

  return () => {
    if (released) return;
    released = true;
    activeLocks = Math.max(0, activeLocks - 1);
    if (activeLocks === 0) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      window.__portfolioLenis?.start();
    }
  };
}
