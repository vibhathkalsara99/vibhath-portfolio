"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { useIntro } from "@/components/providers/IntroProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const CELL_X = 22;
const CELL_Y = 24;

interface ColumnStream {
  head: number;
  speed: number;
  length: number;
  tone: "copper" | "steel";
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const DARK_BINARY_PALETTE = {
  base: "148, 163, 184",
  copper: "251, 146, 60",
  steel: "56, 189, 248",
  baseAlpha: 0.24,
  peakAlpha: 0.94,
  font: '500 13px "IBM Plex Mono", ui-monospace, monospace',
};

const LIGHT_BINARY_PALETTE = {
  base: "15, 23, 42",
  copper: "194, 65, 12",
  steel: "3, 105, 161",
  baseAlpha: 0.3,
  peakAlpha: 0.96,
  font: '600 13.5px "IBM Plex Mono", ui-monospace, monospace',
};

export function PortraitBinaryField() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const { introOpen, introLeaving } = useIntro();
  const reduced = useReducedMotion();
  const pausedForIntro = introOpen && !introLeaving;

  const isDark = resolvedTheme !== "light";
  const isDarkRef = React.useRef(isDark);
  const redrawRef = React.useRef<(() => void) | null>(null);

  React.useLayoutEffect(() => {
    isDarkRef.current = isDark;
    redrawRef.current?.();
  }, [isDark]);

  React.useEffect(() => {
    // Pause portrait binary canvas completely while the opaque Intro curtain is covering the screen
    if (pausedForIntro) return;

    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let visible = true;
    let isMobile = window.innerWidth < 768;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let bits: Uint8Array = new Uint8Array(0);
    let cellMask: Float32Array = new Float32Array(0);
    let streams: ColumnStream[] = [];
    let lastTime = performance.now();
    let lastDrawTime = 0;
    let flipAccum = 0;

    const seed = () => {
      isMobile = window.innerWidth < 768;
      const rect = wrap.getBoundingClientRect();
      width = Math.max(240, Math.round(rect.width));
      height = Math.max(240, Math.round(rect.height));
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.max(8, Math.ceil(width / CELL_X));
      rows = Math.max(8, Math.ceil(height / CELL_Y));
      bits = new Uint8Array(cols * rows);
      cellMask = new Float32Array(cols * rows);

      const offsetX = (width - (cols - 1) * CELL_X) * 0.5;
      const offsetY = (height - (rows - 1) * CELL_Y) * 0.5;
      const cx = width * 0.5;
      const cy = height * 0.52;
      const rx = width * 0.45;
      const ry = height * 0.47;

      for (let r = 0; r < rows; r += 1) {
        const y = offsetY + r * CELL_Y;
        const bottomFade = 1 - smoothstep(height * 0.78, height * 0.97, y);

        for (let c = 0; c < cols; c += 1) {
          const idx = r * cols + c;
          bits[idx] = Math.random() > 0.5 ? 1 : 0;

          const x = offsetX + c * CELL_X;
          const nx = (x - cx) / rx;
          const ny = (y - cy) / ry;
          const angle = Math.atan2(ny, nx);
          // Subtle organic wave so the feathered silhouette never looks like a box or rigid ring
          const organicOffset =
            0.07 * Math.sin(angle * 3 + 0.6) + 0.045 * Math.cos(angle * 5 - 0.4);
          const dist = Math.hypot(nx, ny) + organicOffset;

          const radialFade = 1 - smoothstep(0.42, 0.96, dist);
          cellMask[idx] = radialFade * bottomFade;
        }
      }

      streams = Array.from({ length: cols }, (_, c) => ({
        head: Math.random() * (rows + 8) - 6,
        speed: 1.8 + (c % 5) * 0.55 + Math.random() * 0.9,
        length: 4 + (c % 4) * 2,
        tone: c % 3 === 0 ? "copper" : "steel",
      }));
    };

    const draw = (now: number) => {
      rafId = 0;
      if (isMobile && !reduced) {
        if (now - lastDrawTime < 42) {
          if (visible) rafId = requestAnimationFrame(draw);
          return;
        }
        lastDrawTime = now;
      }

      const palette = isDarkRef.current
        ? DARK_BINARY_PALETTE
        : LIGHT_BINARY_PALETTE;
      const dt = Math.min(0.06, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      ctx.font = palette.font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (!reduced) {
        flipAccum += dt;
        if (flipAccum > 0.14) {
          flipAccum = 0;
          const flips = Math.max(3, Math.floor(bits.length * 0.015));
          for (let f = 0; f < flips; f += 1) {
            const idx = Math.floor(Math.random() * bits.length);
            bits[idx] = bits[idx] === 1 ? 0 : 1;
          }
        }
      }

      const offsetX = (width - (cols - 1) * CELL_X) * 0.5;
      const offsetY = (height - (rows - 1) * CELL_Y) * 0.5;

      for (let c = 0; c < cols; c += 1) {
        const stream = streams[c];
        if (!reduced) {
          stream.head += stream.speed * dt;
          if (stream.head - stream.length > rows + 2) {
            stream.head = -2 - Math.random() * 6;
            stream.tone = Math.random() > 0.45 ? "copper" : "steel";
          }
        }

        const x = offsetX + c * CELL_X;
        const rgb = stream.tone === "copper" ? palette.copper : palette.steel;

        for (let r = 0; r < rows; r += 1) {
          const idx = r * cols + c;
          const maskAlpha = cellMask[idx];
          if (maskAlpha <= 0.01) continue;

          const y = offsetY + r * CELL_Y;
          const dist = stream.head - r;
          const bit = bits[idx] === 1 ? "1" : "0";

          if (dist >= 0 && dist <= stream.length) {
            const intensity = 1 - dist / stream.length;
            const alpha =
              (palette.baseAlpha +
                intensity * (palette.peakAlpha - palette.baseAlpha)) *
              maskAlpha;
            ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(${palette.base}, ${(palette.baseAlpha * maskAlpha).toFixed(3)})`;
          }

          ctx.fillText(bit, x, y);
        }
      }

      if (!reduced && visible) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const start = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible && !reduced) start();
      },
      { rootMargin: "160px 0px" }
    );
    io.observe(wrap);

    const ro = new ResizeObserver(() => {
      seed();
      draw(performance.now());
    });
    ro.observe(wrap);

    redrawRef.current = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      draw(performance.now());
    };
    seed();
    draw(performance.now());

    return () => {
      redrawRef.current = null;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
    };
  }, [reduced, pausedForIntro]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-4 bottom-0 -z-10 flex items-center justify-center [mask-image:radial-gradient(ellipse_78%_76%_at_50%_50%,#000_44%,transparent_100%)] sm:-inset-x-16 sm:-top-14 sm:[mask-image:none] lg:-inset-x-24 lg:-top-20"
    >
      {/* Subtle Dual-Tone Copper & Steel Glow Behind Silhouette */}
      <div
        className="animate-orb-a absolute top-[18%] left-[12%] h-[48%] w-[48%] rounded-full opacity-30 blur-3xl"
        style={{ background: "var(--cs-orb-1)" }}
      />
      <div
        className="animate-orb-b absolute right-[10%] bottom-[16%] h-[50%] w-[50%] rounded-full opacity-25 blur-3xl"
        style={{ background: "var(--cs-orb-2)" }}
      />

      {/* Organic Per-Cell Feathered 0 / 1 Binary Field (Zero Box Edges) */}
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
