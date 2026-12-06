"use client";

import * as React from "react";
import { useIntro } from "@/components/providers/IntroProvider";
import { cn } from "@/lib/cn";

const MIN_THUMB_HEIGHT = 40;
const MAX_THUMB_HEIGHT = 84;

export function CustomScrollbar() {
  const { introOpen } = useIntro();
  const trackRef = React.useRef<HTMLDivElement>(null);
  const thumbRef = React.useRef<HTMLDivElement>(null);

  const [isScrollable, setIsScrollable] = React.useState(false);
  const [isScrolling, setIsScrolling] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);

  const metricsRef = React.useRef({
    maxScroll: 0,
    trackHeight: 0,
    thumbHeight: MIN_THUMB_HEIGHT,
  });
  const dragRef = React.useRef({
    active: false,
    startY: 0,
    startScrollY: 0,
  });
  const hideTimerRef = React.useRef<number | null>(null);

  const syncThumb = React.useCallback(() => {
    const trackEl = trackRef.current;
    const thumbEl = thumbRef.current;
    if (!trackEl || !thumbEl) return;

    const docHeight = document.documentElement.scrollHeight;
    const viewHeight = window.innerHeight;
    const maxScroll = Math.max(0, docHeight - viewHeight);
    const trackHeight = trackEl.clientHeight;

    if (maxScroll <= 8 || trackHeight <= 0) {
      metricsRef.current = { maxScroll: 0, trackHeight, thumbHeight: MIN_THUMB_HEIGHT };
      setIsScrollable(false);
      return;
    }

    setIsScrollable(true);

    const rawThumb = (viewHeight / docHeight) * trackHeight;
    const thumbHeight = Math.min(
      MAX_THUMB_HEIGHT,
      Math.max(MIN_THUMB_HEIGHT, rawThumb)
    );
    const maxThumbTravel = Math.max(0, trackHeight - thumbHeight);
    const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const thumbY = progress * maxThumbTravel;

    metricsRef.current = { maxScroll, trackHeight, thumbHeight };
    thumbEl.style.height = `${thumbHeight.toFixed(1)}px`;
    thumbEl.style.transform = `translate3d(0, ${thumbY.toFixed(2)}px, 0)`;
  }, []);

  React.useEffect(() => {
    let rafId = 0;

    const scheduleSync = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        syncThumb();
      });
    };

    const onScroll = () => {
      scheduleSync();
      setIsScrolling(true);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
      hideTimerRef.current = window.setTimeout(() => {
        setIsScrolling(false);
      }, 950);
    };

    syncThumb();

    const ro = new ResizeObserver(scheduleSync);
    ro.observe(document.documentElement);
    if (trackRef.current) ro.observe(trackRef.current);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleSync);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [syncThumb]);

  // Window-level pointer drag listeners for smooth thumb scrubbing
  React.useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      if (!dragRef.current.active) return;
      const { maxScroll, trackHeight, thumbHeight } = metricsRef.current;
      const maxTravel = Math.max(1, trackHeight - thumbHeight);
      const dy = event.clientY - dragRef.current.startY;
      const scrollDelta = (dy / maxTravel) * maxScroll;
      const targetY = Math.min(
        maxScroll,
        Math.max(0, dragRef.current.startScrollY + scrollDelta)
      );

      if (window.__portfolioLenis) {
        window.__portfolioLenis.scrollTo(targetY, { immediate: true });
      } else {
        window.scrollTo(0, targetY);
      }
    };

    const onPointerEnd = () => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      setIsDragging(false);
      document.body.style.userSelect = "";
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerEnd);
    window.addEventListener("pointercancel", onPointerEnd);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      document.body.style.userSelect = "";
    };
  }, []);

  const handleThumbPointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    event.preventDefault();
    dragRef.current = {
      active: true,
      startY: event.clientY,
      startScrollY: window.scrollY,
    };
    setIsDragging(true);
    document.body.style.userSelect = "none";
  };

  const handleTrackClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === thumbRef.current) return;
    const trackEl = trackRef.current;
    if (!trackEl) return;

    const rect = trackEl.getBoundingClientRect();
    const { maxScroll, trackHeight, thumbHeight } = metricsRef.current;
    if (maxScroll <= 0 || trackHeight <= 0) return;

    const clickY = event.clientY - rect.top - thumbHeight / 2;
    const maxTravel = Math.max(1, trackHeight - thumbHeight);
    const ratio = Math.min(1, Math.max(0, clickY / maxTravel));
    const targetY = ratio * maxScroll;

    if (window.__portfolioLenis) {
      window.__portfolioLenis.scrollTo(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const active = isScrolling || isHovered || isDragging;

  return (
    <div
      aria-hidden="true"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleTrackClick}
      className={cn(
        "fixed top-3 right-1.5 bottom-3 z-40 hidden w-4 cursor-default justify-center select-none transition-opacity duration-300 md:flex",
        introOpen || !isScrollable
          ? "pointer-events-none opacity-0"
          : active
            ? "opacity-100"
            : "opacity-80"
      )}
    >
      {/* Floating Pill Track Area (invisible rail, pill-only visual) */}
      <div ref={trackRef} className="relative h-full w-[6.5px] rounded-full">
        {/* Copper Slate Gradient Thumb */}
        <div
          ref={thumbRef}
          onPointerDown={handleThumbPointerDown}
          className={cn(
            "absolute top-0 left-0 w-full cursor-default rounded-full will-change-transform transition-[box-shadow,filter] duration-250",
            (isHovered || isDragging) && "brightness-115 saturate-125"
          )}
          style={{
            background:
              "linear-gradient(180deg, var(--cs-accent) 0%, var(--cs-accent-hover) 58%, var(--cs-accent-secondary) 100%)",
            boxShadow:
              isHovered || isDragging
                ? "0 0 14px rgba(234, 88, 12, 0.65)"
                : active
                  ? "0 0 10px rgba(234, 88, 12, 0.45)"
                  : "0 0 6px rgba(234, 88, 12, 0.25)",
          }}
        />
      </div>
    </div>
  );
}

