"use client";

import * as React from "react";
import { useTheme } from "next-themes";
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

export function AmbientBackground() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const reduced = useReducedMotion();
  const isDark = resolvedTheme !== "light";

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let nodes: HaloNode[] = [];
    let posX: Float32Array = new Float32Array(0);
    let posY: Float32Array = new Float32Array(0);
    let cachedZoneEls: HTMLElement[] = [];
    let clearZones: ClearZone[] = [];
    let elsDirty = true;
    let zonesDirty = true;
    let lastZoneCollect = 0;
    let moTimer: number | null = null;
    const waves: ClickWave[] = [];

    const pointer = {
      x: width * 0.5,
      y: height * 0.45,
      tx: width * 0.5,
      ty: height * 0.45,
      active: false,
      strength: 0,
    };

    const palette = isDark
      ? {
          baseRgb: "148, 163, 184",
          copperRgb: "251, 146, 60",
          steelRgb: "56, 189, 248",
          baseEdge: 0.2,
          baseNode: 0.34,
        }
      : {
          baseRgb: "51, 65, 85",
          copperRgb: "194, 65, 12",
          steelRgb: "2, 132, 199",
          baseEdge: 0.18,
          baseNode: 0.32,
        };

    const refreshZoneElements = () => {
      elsDirty = false;
      const selector =
        "main .liquid-glass, header .liquid-glass, main [data-bg-clear]";
      cachedZoneEls = Array.from(
        document.querySelectorAll<HTMLElement>(selector)
      );
    };

    const collectClearZones = (now: number) => {
      zonesDirty = false;
      lastZoneCollect = now;
      if (elsDirty) refreshZoneElements();

      const next: ClearZone[] = [];
      for (let i = 0; i < cachedZoneEls.length; i += 1) {
        const el = cachedZoneEls[i];
        if (!el.isConnected) continue;
        const rect = el.getBoundingClientRect();
        if (
          rect.width <= 0 ||
          rect.height <= 0 ||
          rect.bottom < -60 ||
          rect.top > height + 60
        ) {
          continue;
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
            x: rect.left - 4,
            y: rect.top - 4,
            w: rect.width + 8,
            h: rect.height + 8,
            mode: "card",
            radius: rect.height < 64 ? rect.height * 0.5 : 24,
          });
        }
      }

      clearZones = next;
    };

    const seed = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      // Cap DPR at 1.5 for crisp ambient 1px lines with ~44% less GPU fill work on HiDPI screens
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(
        38,
        Math.min(82, Math.floor((width * height) / 16500))
      );

      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: 1.4 + Math.random() * 1.3,
        copper: i % 2 === 0,
      }));
      posX = new Float32Array(count);
      posY = new Float32Array(count);

      elsDirty = true;
      zonesDirty = true;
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
          grad.addColorStop(0.68, "rgba(0, 0, 0, 0.96)");
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, rx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          // Fast hardware-accelerated rounded clear (avoids expensive per-frame shadowBlur)
          ctx.fillStyle = "rgba(0, 0, 0, 1)";
          drawRoundedRectPath(ctx, z.x, z.y, z.w, z.h, z.radius);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    const draw = (now: number) => {
      rafId = 0;
      if (document.hidden) return;

      if (zonesDirty && now - lastZoneCollect >= 32) {
        collectClearZones(now);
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
      const haloRadiusSq = haloRadius * haloRadius;
      const highlightRadius = width < 640 ? 165 : 230;
      const highlightRadiusSq = highlightRadius * highlightRadius;
      const linkDist = width < 640 ? 128 : 162;
      const linkDistSq = linkDist * linkDist;
      const nodeCount = nodes.length;
      const hasPointer = pointer.strength > 0.01;
      const waveCount = waves.length;

      for (let i = 0; i < nodeCount; i += 1) {
        const n = nodes[i];
        if (!reduced) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 8 || n.x > width - 8) n.vx *= -1;
          if (n.y < 8 || n.y > height - 8) n.vy *= -1;
        }

        let rx = n.x;
        let ry = n.y;

        if (!reduced && hasPointer) {
          const dx = rx - pointer.x;
          const dy = ry - pointer.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < haloRadiusSq && dSq > 0.25) {
            const dist = Math.sqrt(dSq);
            const push = (1 - dist / haloRadius) * 42 * pointer.strength;
            rx += (dx / dist) * push;
            ry += (dy / dist) * push;
          }
        }

        posX[i] = rx;
        posY[i] = ry;
      }

      // Draw connected web edges using fast squared-distance rejection
      ctx.lineWidth = 1;
      for (let i = 0; i < nodeCount; i += 1) {
        const ax = posX[i];
        const ay = posY[i];
        const aCopper = nodes[i].copper;

        for (let j = i + 1; j < nodeCount; j += 1) {
          const dx = ax - posX[j];
          const dy = ay - posY[j];
          const dSq = dx * dx + dy * dy;
          if (dSq >= linkDistSq) continue;

          const dist = Math.sqrt(dSq);
          const mx = (ax + posX[j]) * 0.5;
          const my = (ay + posY[j]) * 0.5;

          let nearHalo = 0;
          if (hasPointer) {
            const pdx = mx - pointer.x;
            const pdy = my - pointer.y;
            const pdSq = pdx * pdx + pdy * pdy;
            if (pdSq < highlightRadiusSq) {
              nearHalo = (1 - Math.sqrt(pdSq) / highlightRadius) * pointer.strength;
            }
          }

          let waveBoost = 0;
          for (let w = 0; w < waveCount; w += 1) {
            const wv = waves[w];
            const wd = Math.abs(Math.hypot(mx - wv.x, my - wv.y) - wv.r);
            if (wd < 44) {
              waveBoost = Math.max(waveBoost, (1 - wd / 44) * wv.life * 0.7);
            }
          }

          const baseAlpha = (1 - dist / linkDist) * palette.baseEdge;
          const boost = nearHalo * 0.48 > waveBoost ? nearHalo * 0.48 : waveBoost;
          const rgb =
            boost > 0.1
              ? aCopper
                ? palette.copperRgb
                : palette.steelRgb
              : palette.baseRgb;

          ctx.strokeStyle = `rgba(${rgb}, ${Math.min(0.8, baseAlpha + boost).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(posX[j], posY[j]);
          ctx.stroke();
        }
      }

      // Draw expanding soft copper ring for click waves
      for (let w = 0; w < waveCount; w += 1) {
        const wv = waves[w];
        ctx.strokeStyle = `rgba(${palette.copperRgb}, ${(wv.life * 0.34).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(wv.x, wv.y, wv.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw nodes
      for (let i = 0; i < nodeCount; i += 1) {
        const ax = posX[i];
        const ay = posY[i];
        const n = nodes[i];

        let near = 0;
        if (hasPointer) {
          const pdx = ax - pointer.x;
          const pdy = ay - pointer.y;
          const pdSq = pdx * pdx + pdy * pdy;
          if (pdSq < highlightRadiusSq) {
            near = (1 - Math.sqrt(pdSq) / highlightRadius) * pointer.strength;
          }
        }

        let waveGlow = 0;
        for (let w = 0; w < waveCount; w += 1) {
          const wv = waves[w];
          const wd = Math.abs(Math.hypot(ax - wv.x, ay - wv.y) - wv.r);
          if (wd < 44) {
            waveGlow = Math.max(waveGlow, (1 - wd / 44) * wv.life);
          }
        }

        const energy = near > waveGlow ? near : waveGlow;
        const rgb =
          energy > 0.08
            ? n.copper
              ? palette.copperRgb
              : palette.steelRgb
            : palette.baseRgb;

        ctx.fillStyle = `rgba(${rgb}, ${Math.min(0.92, palette.baseNode + energy * 0.65).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ax, ay, n.r + energy * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Softly clear the web strictly behind cards, text blocks, and the Hero portrait
      punchOutContentZones();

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
      zonesDirty = true;
      if (reduced) draw(performance.now());
    };

    const markDomChanged = () => {
      if (moTimer !== null) return;
      moTimer = window.setTimeout(() => {
        moTimer = null;
        elsDirty = true;
        zonesDirty = true;
        if (reduced) draw(performance.now());
      }, 180);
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
      if (waves.length < 4) {
        waves.push({ x: event.clientX, y: event.clientY, r: 8, life: 1 });
      }
    };

    const onResize = () => {
      seed();
      if (reduced) draw(performance.now());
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
    const mo = mainEl ? new MutationObserver(markDomChanged) : null;
    if (mainEl && mo) {
      mo.observe(mainEl, { childList: true, subtree: true });
    }

    seed();
    if (reduced) {
      draw(performance.now());
    } else {
      start();
    }

    window.addEventListener("scroll", markDirty, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      if (moTimer !== null) window.clearTimeout(moTimer);
      mo?.disconnect();
      window.removeEventListener("scroll", markDirty);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isDark, reduced]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
