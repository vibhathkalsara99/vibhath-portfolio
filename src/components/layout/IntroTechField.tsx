"use client";

import * as React from "react";
import {
  siDocker,
  siFigma,
  siGit,
  siGithub,
  siGraphql,
  siLinux,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPrisma,
  siPython,
  siReact,
  siRedis,
  siSpringboot,
  siTailwindcss,
  siTypescript,
  siVercel,
  type SimpleIcon,
} from "simple-icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type Depth = "far" | "mid" | "near";
type Tone = "copper" | "steel" | "slate";

interface FloatingTechNode {
  icon: SimpleIcon;
  x: string;
  y: string;
  size: number;
  depth: Depth;
  tone: Tone;
  dur: string;
  delay: string;
  altAnim?: boolean;
  hideOnMobile?: boolean;
}

const TECH_NODES: FloatingTechNode[] = [
  // Top perimeter
  { icon: siNextdotjs, x: "8%", y: "12%", size: 42, depth: "near", tone: "steel", dur: "10s", delay: "-1s" },
  { icon: siTypescript, x: "23%", y: "9%", size: 32, depth: "mid", tone: "steel", dur: "12s", delay: "-4s", altAnim: true },
  { icon: siReact, x: "42%", y: "10%", size: 44, depth: "near", tone: "steel", dur: "11s", delay: "-2s" },
  { icon: siDocker, x: "61%", y: "11%", size: 36, depth: "mid", tone: "copper", dur: "13s", delay: "-6s", altAnim: true },
  { icon: siTailwindcss, x: "78%", y: "9%", size: 38, depth: "mid", tone: "steel", dur: "9.5s", delay: "-3s" },
  { icon: siGithub, x: "92%", y: "15%", size: 40, depth: "near", tone: "slate", dur: "12s", delay: "-5s", altAnim: true },

  // Left & right flanks (clear of central terminal + greeting)
  { icon: siNodedotjs, x: "6%", y: "40%", size: 38, depth: "mid", tone: "copper", dur: "11.5s", delay: "-2.5s", hideOnMobile: true },
  { icon: siPython, x: "11%", y: "66%", size: 30, depth: "far", tone: "slate", dur: "14s", delay: "-7s", altAnim: true, hideOnMobile: true },
  { icon: siSpringboot, x: "93%", y: "44%", size: 36, depth: "mid", tone: "copper", dur: "10.5s", delay: "-1.5s", hideOnMobile: true },
  { icon: siPostgresql, x: "89%", y: "68%", size: 38, depth: "near", tone: "steel", dur: "12.5s", delay: "-4.5s", altAnim: true, hideOnMobile: true },

  // Bottom perimeter
  { icon: siGit, x: "9%", y: "88%", size: 40, depth: "near", tone: "copper", dur: "10.5s", delay: "-3.5s" },
  { icon: siLinux, x: "26%", y: "90%", size: 34, depth: "mid", tone: "slate", dur: "13.5s", delay: "-6.5s", altAnim: true },
  { icon: siMongodb, x: "45%", y: "89%", size: 32, depth: "far", tone: "slate", dur: "12s", delay: "-2s" },
  { icon: siRedis, x: "64%", y: "90%", size: 36, depth: "mid", tone: "copper", dur: "11s", delay: "-5.5s", altAnim: true },
  { icon: siGraphql, x: "80%", y: "88%", size: 34, depth: "mid", tone: "steel", dur: "10s", delay: "-1s" },
  { icon: siVercel, x: "93%", y: "89%", size: 28, depth: "far", tone: "slate", dur: "14s", delay: "-8s", altAnim: true },

  // Subtle deep mid-background accents
  { icon: siPrisma, x: "33%", y: "26%", size: 26, depth: "far", tone: "slate", dur: "15s", delay: "-3s", hideOnMobile: true },
  { icon: siFigma, x: "71%", y: "27%", size: 26, depth: "far", tone: "copper", dur: "14.5s", delay: "-6s", altAnim: true, hideOnMobile: true },
];

const DEPTH_STYLE: Record<Depth, { opacity: number; blur: string; parallax: number }> = {
  far: { opacity: 0.11, blur: "blur(1.2px)", parallax: 8 },
  mid: { opacity: 0.17, blur: "blur(0px)", parallax: 16 },
  near: { opacity: 0.23, blur: "blur(0px)", parallax: 26 },
};

const TONE_COLOR: Record<Tone, { color: string; glow: string }> = {
  copper: { color: "#FB923C", glow: "drop-shadow(0 0 16px rgba(234, 88, 12, 0.35))" },
  steel: { color: "#38BDF8", glow: "drop-shadow(0 0 16px rgba(56, 189, 248, 0.30))" },
  slate: { color: "#94A3B8", glow: "drop-shadow(0 0 12px rgba(148, 163, 184, 0.22))" },
};

export function IntroTechField() {
  const reduced = useReducedMotion();
  const layerRefs = React.useRef<Record<Depth, HTMLDivElement | null>>({
    far: null,
    mid: null,
    near: null,
  });

  React.useEffect(() => {
    if (reduced) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const tick = () => {
      rafId = 0;
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      (["far", "mid", "near"] as Depth[]).forEach((depth) => {
        const el = layerRefs.current[depth];
        if (!el) return;
        const mult = DEPTH_STYLE[depth].parallax;
        el.style.transform = `translate3d(${(currentX * mult).toFixed(2)}px, ${(currentY * mult).toFixed(2)}px, 0)`;
      });

      if (
        Math.abs(targetX - currentX) > 0.002 ||
        Math.abs(targetY - currentY) > 0.002
      ) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      targetX = event.clientX / window.innerWidth - 0.5;
      targetY = event.clientY / window.innerHeight - 0.5;
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [reduced]);

  const byDepth: Record<Depth, FloatingTechNode[]> = {
    far: TECH_NODES.filter((n) => n.depth === "far"),
    mid: TECH_NODES.filter((n) => n.depth === "mid"),
    near: TECH_NODES.filter((n) => n.depth === "near"),
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {(["far", "mid", "near"] as Depth[]).map((depth) => {
        const dStyle = DEPTH_STYLE[depth];
        return (
          <div
            key={depth}
            ref={(el) => {
              layerRefs.current[depth] = el;
            }}
            className="absolute inset-0 will-change-transform"
          >
            {byDepth[depth].map((node) => {
              const tone = TONE_COLOR[node.tone];
              return (
                <div
                  key={node.icon.slug}
                  className={
                    node.hideOnMobile
                      ? "hidden -translate-x-1/2 -translate-y-1/2 sm:block absolute"
                      : "absolute -translate-x-1/2 -translate-y-1/2"
                  }
                  style={{
                    left: node.x,
                    top: node.y,
                    opacity: dStyle.opacity,
                    filter:
                      depth === "near"
                        ? `${dStyle.blur} ${tone.glow}`.trim()
                        : dStyle.blur,
                  }}
                >
                  <div
                    className={
                      node.altAnim
                        ? "animate-tech-float-b"
                        : "animate-tech-float-a"
                    }
                    style={
                      {
                        "--dur": node.dur,
                        "--delay": node.delay,
                        color: tone.color,
                      } as React.CSSProperties
                    }
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width={node.size}
                      height={node.size}
                      fill="currentColor"
                    >
                      <path d={node.icon.path} />
                    </svg>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

