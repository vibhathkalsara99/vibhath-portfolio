"use client";

import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const CELL_X = 28;
const CELL_Y = 28;

interface CurtainStream {
  head: number;
  speed: number;
  length: number;
  tone: "copper" | "steel";
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Atmospheric dark Copper Slate 0 / 1 binary field for the Intro Curtain.
 * Softly clears the center text zone while keeping copper & steel data pulses alive around it.
 */
export function IntroBinaryBackdrop() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;
    let cellX = CELL_X;
    let cellY = CELL_Y;
    let cols = 0;
    let rows = 0;
    let bits: Uint8Array = new Uint8Array(0);
    let cellMask: Float32Array = new Float32Array(0);
    let streams: CurtainStream[] = [];
    let lastTime = performance.now();
    let lastDrawTime = 0;
    let flipAccum = 0;

    const seed = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      cellX = isMobile ? 36 : CELL_X;
      cellY = isMobile ? 36 : CELL_Y;
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.max(10, Math.ceil(width / cellX));
      rows = Math.max(10, Math.ceil(height / cellY));
      bits = new Uint8Array(cols * rows);
      cellMask = new Float32Array(cols * rows);

      const offsetX = (width - (cols - 1) * cellX) * 0.5;
      const offsetY = (height - (rows - 1) * cellY) * 0.5;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const rx = Math.max(240, width * 0.48);
      const ry = Math.max(200, height * 0.46);

      for (let r = 0; r < rows; r += 1) {
        const y = offsetY + r * cellY;
        for (let c = 0; c < cols; c += 1) {
          const idx = r * cols + c;
          bits[idx] = Math.random() > 0.5 ? 1 : 0;

          const x = offsetX + c * cellX;
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry);

          // Gently dim the focal center behind the headline/loader and feather smoothly at outer edges
          const centerClear = 0.24 + 0.76 * smoothstep(0.28, 0.72, d);
          const outerEdge = 1 - smoothstep(0.92, 1.32, d);
          cellMask[idx] = centerClear * outerEdge;
        }
      }

      streams = Array.from({ length: cols }, (_, c) => ({
        head: Math.random() * (rows + 12) - 8,
        speed: 1.4 + (c % 5) * 0.45 + Math.random() * 0.7,
        length: 5 + (c % 4) * 2,
        tone: c % 3 === 0 ? "copper" : "steel",
      }));
    };

    const draw = (now: number) => {
      rafId = 0;
      if (isMobile && !reduced && now - lastDrawTime < 40) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      lastDrawTime = now;

      const dt = Math.min(0.06, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      ctx.font = '500 12.5px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (!reduced) {
        flipAccum += dt;
        if (flipAccum > 0.16) {
          flipAccum = 0;
          const flips = Math.max(4, Math.floor(bits.length * 0.012));
          for (let f = 0; f < flips; f += 1) {
            const idx = Math.floor(Math.random() * bits.length);
            bits[idx] = bits[idx] === 1 ? 0 : 1;
          }
        }
      }

      const offsetX = (width - (cols - 1) * cellX) * 0.5;
      const offsetY = (height - (rows - 1) * cellY) * 0.5;

      for (let c = 0; c < cols; c += 1) {
        const stream = streams[c];
        if (!reduced) {
          stream.head += stream.speed * dt;
          if (stream.head - stream.length > rows + 3) {
            stream.head = -3 - Math.random() * 8;
            stream.tone = Math.random() > 0.48 ? "copper" : "steel";
          }
        }

        const x = offsetX + c * cellX;
        const rgb = stream.tone === "copper" ? "251, 146, 60" : "56, 189, 248";

        for (let r = 0; r < rows; r += 1) {
          const idx = r * cols + c;
          const mask = cellMask[idx];
          if (mask <= 0.02) continue;

          const y = offsetY + r * cellY;
          const dist = stream.head - r;
          const bit = bits[idx] === 1 ? "1" : "0";

          if (dist >= 0 && dist <= stream.length) {
            const intensity = 1 - dist / stream.length;
            const alpha = (0.1 + intensity * 0.48) * mask;
            ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(148, 163, 184, ${(0.11 * mask).toFixed(3)})`;
          }

          ctx.fillText(bit, x, y);
        }
      }

      if (!reduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onResize = () => {
      seed();
      draw(performance.now());
    };

    seed();
    draw(performance.now());
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

