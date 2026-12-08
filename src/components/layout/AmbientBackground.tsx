"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { useIntro } from "@/components/providers/IntroProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface HaloNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  copper: boolean;
}

interface ClickWave {
  x: number;
  y: number;
  r: number;
  life: number;
}

interface ClearZone {
  x: number;
  y: number;
  w: number;
  h: number;
  mode: "card" | "soft";
  radius: number;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

const DARK_PALETTE = {
  baseRgb: "148, 163, 184",
  copperRgb: "251, 146, 60",
  steelRgb: "56, 189, 248",
  baseEdge: 0.2,
  baseNode: 0.34,
};

const LIGHT_PALETTE = {
  baseRgb: "51, 65, 85",
  copperRgb: "194, 65, 12",
  steelRgb: "2, 132, 199",
  baseEdge: 0.18,
  baseNode: 0.32,
};

export function AmbientBackground() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const { introOpen, introLeaving } = useIntro();
  const reduced = useReducedMotion();
  const isDark = resolvedTheme !== "light";
  const isDarkRef = React.useRef(isDark);
  const redrawRef = React.useRef<(() => void) | null>(null);
  const pausedForIntro = introOpen && !introLeaving;

  React.useLayoutEffect(() => {
    isDarkRef.current = isDark;
    redrawRef.current?.();
  }, [isDark]);

  React.useEffect(() => {
    // Do not run any background canvas loop while the opaque Intro curtain covers the viewport
    if (pausedForIntro) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;
    let lastDrawTime = 0;
    let nodes: HaloNode[] = [];
    let clearZones: ClearZone[] = [];
    let zonesDirty = true;
    const waves: ClickWave[] = [];

    const pointer = {
      x: width * 0.5,
      y: height * 0.45,
      tx: width * 0.5,
      ty: height * 0.45,
      active: false,
      strength: 0,
    };

    const collectClearZones = () => {
      zonesDirty = false;
      const next: ClearZone[] = [];
      const selector =
        "main .liquid-glass, header .liquid-glass, main [data-bg-clear]";
      const els = document.querySelectorAll<HTMLElement>(selector);

      els.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (
          rect.width <= 0 ||
          rect.height <= 0 ||
          rect.bottom < -60 ||
          rect.top > height + 60
        ) {
          return;
        }

        const clearAttr = el.dataset.bgClear;
        if (clearAttr === "soft" || clearAttr === "portrait") {
          const padX = clearAttr === "portrait" ? 44 : 26;
          const padY = clearAttr === "portrait" ? 36 : 22;
          next.push({
            x: rect.left - padX,
            y: rect.top - padY,
            w: rect.width + padX * 2,
            h: rect.height + padY * 2,
            mode: "soft",
            radius: 0,
          });
        } else {
          next.push({
            x: rect.left - 2,
            y: rect.top - 2,
            w: rect.width + 4,
            h: rect.height + 4,
            mode: "card",
            radius: rect.height < 64 ? rect.height * 0.5 : 24,
          });
        }
      });

      clearZones = next;
    };

    const seed = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      // On mobile (< 768px), cap DPR to 1 and node count to 22 to eliminate GPU fill-rate & O(n²) lag
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = isMobile
        ? 22
        : Math.max(46, Math.min(125, Math.floor((width * height) / 11500)));

      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (isMobile ? 0.32 : 0.42),
        vy: (Math.random() - 0.5) * (isMobile ? 0.32 : 0.42),
        r: 1.4 + Math.random() * 1.3,
        copper: i % 2 === 0,
      }));

      zonesDirty = !isMobile;
      if (isMobile) clearZones = [];
    };

    const punchOutContentZones = () => {
      if (clearZones.length === 0) return;

      ctx.save();
      ctx.globalCompositeOperation = "destination-out";

      for (let i = 0; i < clearZones.length; i += 1) {
        const z = clearZones[i];

        if (z.mode === "soft") {
          const cx = z.x + z.w * 0.5;
          const cy = z.y + z.h * 0.5;
          const rx = Math.max(1, z.w * 0.58);
          const ry = Math.max(1, z.h * 0.58);

          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(1, ry / rx);
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
          grad.addColorStop(0, "rgba(0, 0, 0, 1)");
          grad.addColorStop(0.66, "rgba(0, 0, 0, 0.96)");
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, rx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.shadowBlur = 22;
          ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
          ctx.fillStyle = "rgba(0, 0, 0, 1)";
          drawRoundedRectPath(ctx, z.x, z.y, z.w, z.h, z.radius);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    const draw = (now = performance.now()) => {
      rafId = 0;
      if (document.hidden) return;

      // On mobile (< 768px), throttle to ~28fps so background motion stays smooth without starving touch scrolling.
      if (isMobile && !reduced) {
        if (now - lastDrawTime < 34) {
          rafId = requestAnimationFrame(draw);
          return;
        }
        lastDrawTime = now;
      }

      const palette = isDarkRef.current ? DARK_PALETTE : LIGHT_PALETTE;

      // Avoid expensive scroll-triggered DOM layout reads & shadowBlur punch-outs on mobile
      if (!isMobile && zonesDirty) {
        collectClearZones();
      }

      ctx.clearRect(0, 0, width, height);

      pointer.x += (pointer.tx - pointer.x) * 0.14;
      pointer.y += (pointer.ty - pointer.y) * 0.14;
      const targetStrength = pointer.active ? 1 : 0;
      pointer.strength += (targetStrength - pointer.strength) * 0.08;

      for (let w = waves.length - 1; w >= 0; w -= 1) {
        waves[w].r += 7;
        waves[w].life *= 0.955;
        if (waves[w].life < 0.02) waves.splice(w, 1);
      }

      const haloRadius = width < 640 ? 105 : 145;
      const highlightRadius = width < 640 ? 165 : 230;
      const linkDist = width < 640 ? 128 : 162;

      const positions = nodes.map((n) => {
        if (!reduced) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 8 || n.x > width - 8) n.vx *= -1;
          if (n.y < 8 || n.y > height - 8) n.vy *= -1;
        }

        let rx = n.x;
        let ry = n.y;

        if (!reduced && pointer.strength > 0.01) {
          const dx = rx - pointer.x;
          const dy = ry - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < haloRadius && dist > 0.5) {
            const push = (1 - dist / haloRadius) * 42 * pointer.strength;
            rx += (dx / dist) * push;
            ry += (dy / dist) * push;
          }
        }

        return { x: rx, y: ry, n };
      });

      // Draw connected web edges
      ctx.lineWidth = 1;
      for (let i = 0; i < positions.length; i += 1) {
        const a = positions[i];
        for (let j = i + 1; j < positions.length; j += 1) {
          const b = positions[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist >= linkDist) continue;

          const mx = (a.x + b.x) * 0.5;
          const my = (a.y + b.y) * 0.5;

          const nearHalo =
            pointer.strength > 0.01
              ? Math.max(
                  0,
                  1 - Math.hypot(mx - pointer.x, my - pointer.y) / highlightRadius
                ) * pointer.strength
              : 0;

          let waveBoost = 0;
          for (let w = 0; w < waves.length; w += 1) {
            const wd = Math.abs(
              Math.hypot(mx - waves[w].x, my - waves[w].y) - waves[w].r
            );
            if (wd < 44) {
              waveBoost = Math.max(
                waveBoost,
                (1 - wd / 44) * waves[w].life * 0.7
              );
            }
          }

          const baseAlpha = (1 - dist / linkDist) * palette.baseEdge;
          const boost = Math.max(nearHalo * 0.48, waveBoost);
          const rgb =
            boost > 0.1
              ? a.n.copper
                ? palette.copperRgb
                : palette.steelRgb
              : palette.baseRgb;

          ctx.strokeStyle = `rgba(${rgb}, ${Math.min(0.8, baseAlpha + boost).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Draw expanding soft copper ring for click waves
      for (let w = 0; w < waves.length; w += 1) {
        const wv = waves[w];
        ctx.strokeStyle = `rgba(${palette.copperRgb}, ${(wv.life * 0.34).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(wv.x, wv.y, wv.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw nodes
      for (let i = 0; i < positions.length; i += 1) {
        const a = positions[i];
        const near =
          pointer.strength > 0.01
            ? Math.max(
                0,
                1 - Math.hypot(a.x - pointer.x, a.y - pointer.y) / highlightRadius
              ) * pointer.strength
            : 0;

        let waveGlow = 0;
        for (let w = 0; w < waves.length; w += 1) {
          const wd = Math.abs(
            Math.hypot(a.x - waves[w].x, a.y - waves[w].y) - waves[w].r
          );
          if (wd < 44) {
            waveGlow = Math.max(waveGlow, (1 - wd / 44) * waves[w].life);
          }
        }

        const energy = Math.max(near, waveGlow);
        const rgb =
          energy > 0.08
            ? a.n.copper
              ? palette.copperRgb
              : palette.steelRgb
            : palette.baseRgb;

        ctx.fillStyle = `rgba(${rgb}, ${Math.min(0.92, palette.baseNode + energy * 0.65).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.n.r + energy * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Softly clear the web strictly behind cards, text blocks, and the Hero portrait (desktop only;
      // mobile skips software shadowBlur punch-out to keep touch scrolling at full speed)
      if (!isMobile) {
        punchOutContentZones();
      }

      if (!reduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const start = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const markDirty = () => {
      if (isMobile) return;
      zonesDirty = true;
      if (reduced) draw();
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (reduced) return;
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.active = true;
      // Keep click wave on desktop only; mobile uses the interactive halo without circular click waves
      if (!isMobile && waves.length < 4) {
        waves.push({ x: event.clientX, y: event.clientY, r: 8, life: 1 });
      }
    };

    const onResize = () => {
      // Ignore mobile browser URL-bar show/hide height shifts so scrolling never re-seeds the canvas
      if (
        isMobile &&
        Math.abs(window.innerWidth - width) < 2 &&
        Math.abs(window.innerHeight - height) < 140
      ) {
        return;
      }
      seed();
      if (reduced) draw();
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!reduced) {
        zonesDirty = true;
        start();
      }
    };

    const mainEl = document.querySelector("main");
    const mo = mainEl
      ? new MutationObserver(markDirty)
      : null;
    if (mainEl && mo) {
      mo.observe(mainEl, { childList: true, subtree: true });
    }

    redrawRef.current = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      draw();
    };
    seed();
    if (reduced) {
      draw();
    } else {
      start();
    }

    window.addEventListener("scroll", markDirty, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("pointerup", onPointerLeave, { passive: true });
    window.addEventListener("pointercancel", onPointerLeave, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      redrawRef.current = null;
      cancelAnimationFrame(rafId);
      mo?.disconnect();
      window.removeEventListener("scroll", markDirty);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("pointerup", onPointerLeave);
      window.removeEventListener("pointercancel", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced, pausedForIntro]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
