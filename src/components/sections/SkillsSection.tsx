"use client";

import * as React from "react";
import { motion, useInView } from "framer-motion";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TechIcon } from "@/components/ui/TechIcon";
import { skillGroups } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import type { SkillGroup } from "@/types/portfolio";

const TOTAL_SKILLS = skillGroups.reduce(
  (sum, group) => sum + group.items.length,
  0
);

const COL_TONES: ("copper" | "steel" | "copper")[] = [
  "copper",
  "steel",
  "copper",
];

// Column x-centers matching a 3-column grid with 24px gaps across a 1200-unit viewBox
const COL_X = [194, 600, 1006] as const;

export function SkillsSection() {
  const sectionRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.08 });
  const reduced = useReducedMotion();
  const [hoveredCol, setHoveredCol] = React.useState<number | null>(null);

  const topRow = skillGroups.slice(0, 3);
  const bottomRow = skillGroups.slice(3, 6);

  return (
    <div ref={sectionRef} className="space-y-10 sm:space-y-12">
      <MotionReveal>
        <SectionHeading
          align="center"
          index="03"
          eyebrow="Skills & Tech Stack"
          title="What I engineer with."
          description="Core languages, frameworks, cloud & devops technologies & tools, I use to turn ideas into working solutions."
        />
      </MotionReveal>

      <div className="relative">
        {/* ==================== ROW 1 (3 CARDS ON DESKTOP) ==================== */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {topRow.map((group, colIdx) => (
            <MotionReveal key={group.id} delay={colIdx * 0.06}>
              <div
                className="h-full"
                onMouseEnter={() => setHoveredCol(colIdx)}
                onMouseLeave={() => setHoveredCol(null)}
              >
                <SkillGroupCard
                  group={group}
                  tone={COL_TONES[colIdx]}
                  highlighted={hoveredCol === colIdx}
                />
              </div>
            </MotionReveal>
          ))}
        </div>

        {/* ==================== ANIMATED INTER-ROW BUS LINES (DESKTOP) ==================== */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden h-12 w-full lg:block"
        >
          <svg
            viewBox="0 0 1200 52"
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
          >
            {COL_X.map((x, colIdx) => {
              const isActive = hoveredCol === colIdx;
              const color =
                COL_TONES[colIdx] === "copper"
                  ? "var(--cs-accent)"
                  : "var(--cs-accent-secondary)";
              const d = `M ${x} 0 L ${x} 52`;

              return (
                <g key={x}>
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--cs-divider)"
                    strokeWidth={isActive ? 2.6 : 1.8}
                  />
                  <motion.path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth={isActive ? 2.6 : 1.8}
                    strokeOpacity={isActive ? 0.95 : 0.45}
                    initial={{ pathLength: reduced ? 1 : 0 }}
                    animate={{ pathLength: inView || reduced ? 1 : 0 }}
                    transition={{
                      duration: 0.6,
                      delay: 0.15 + colIdx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                  {inView && !reduced ? (
                    <path
                      d={d}
                      pathLength={1000}
                      fill="none"
                      stroke={color}
                      strokeWidth={isActive ? 3.2 : 2.4}
                      strokeLinecap="round"
                      strokeDasharray="180 1050"
                      className="animate-pcb-pulse"
                      style={
                        {
                          "--pulse-delay": `${(colIdx * 0.55).toFixed(2)}s`,
                        } as React.CSSProperties
                      }
                    />
                  ) : null}
                  {/* Midpoint Via */}
                  <circle
                    cx={x}
                    cy={26}
                    r={isActive ? 4.5 : 3.5}
                    fill="var(--cs-bg)"
                    stroke={color}
                    strokeWidth={1.6}
                  />
                  <circle cx={x} cy={26} r={1.5} fill={color} />
                </g>
              );
            })}
          </svg>
        </div>

        {/* ==================== ROW 2 (3 CARDS ON DESKTOP) ==================== */}
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-0 lg:grid-cols-3 lg:gap-6">
          {bottomRow.map((group, colIdx) => (
            <MotionReveal key={group.id} delay={0.12 + colIdx * 0.06}>
              <div
                className="h-full"
                onMouseEnter={() => setHoveredCol(colIdx)}
                onMouseLeave={() => setHoveredCol(null)}
              >
                <SkillGroupCard
                  group={group}
                  tone={COL_TONES[colIdx]}
                  highlighted={hoveredCol === colIdx}
                />
              </div>
            </MotionReveal>
          ))}
        </div>

        {/* ==================== CONVERGING ANIMATED CIRCUIT FUNNEL -> 24+ HUB (DESKTOP) ==================== */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden h-28 w-full lg:block"
        >
          <svg
            viewBox="0 0 1200 112"
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
          >
            {[
              {
                colIdx: 0,
                d: `M ${COL_X[0]} 0 L ${COL_X[0]} 44 L ${COL_X[0] + 44} 88 L 486 88 L 510 112`,
                vias: [
                  [COL_X[0], 44],
                  [COL_X[0] + 44, 88],
                  [486, 88],
                ] as [number, number][],
                end: [510, 112] as [number, number],
              },
              {
                colIdx: 1,
                d: `M ${COL_X[1]} 0 L ${COL_X[1]} 112`,
                vias: [[COL_X[1], 56]] as [number, number][],
                end: [600, 112] as [number, number],
              },
              {
                colIdx: 2,
                d: `M ${COL_X[2]} 0 L ${COL_X[2]} 44 L ${COL_X[2] - 44} 88 L 714 88 L 690 112`,
                vias: [
                  [COL_X[2], 44],
                  [COL_X[2] - 44, 88],
                  [714, 88],
                ] as [number, number][],
                end: [690, 112] as [number, number],
              },
            ].map(({ colIdx, d, vias, end }) => {
              const isActive = hoveredCol === colIdx;
              const color =
                COL_TONES[colIdx] === "copper"
                  ? "var(--cs-accent)"
                  : "var(--cs-accent-secondary)";

              return (
                <g key={colIdx}>
                  {/* Subtle Base Track */}
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--cs-divider)"
                    strokeWidth={isActive ? 2.8 : 1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Scroll-Drawn Copper / Steel Trace */}
                  <motion.path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth={isActive ? 2.8 : 1.8}
                    strokeOpacity={isActive ? 0.95 : 0.48}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: reduced ? 1 : 0 }}
                    animate={{ pathLength: inView || reduced ? 1 : 0 }}
                    transition={{
                      duration: 0.9,
                      delay: 0.28 + colIdx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />

                  {/* Continuous Animated Signal Pulse into the 24+ Hub */}
                  {inView && !reduced ? (
                    <path
                      d={d}
                      pathLength={1000}
                      fill="none"
                      stroke={color}
                      strokeWidth={isActive ? 3.4 : 2.4}
                      strokeLinecap="round"
                      strokeDasharray="140 1100"
                      className="animate-pcb-pulse"
                      style={
                        {
                          "--pulse-delay": `${(0.35 + colIdx * 0.55).toFixed(2)}s`,
                        } as React.CSSProperties
                      }
                    />
                  ) : null}

                  {/* Top Start Pad */}
                  <circle cx={COL_X[colIdx]} cy={2} r={3.5} fill={color} />

                  {/* Bend Vias */}
                  {vias.map(([vx, vy]) => (
                    <g key={`${vx}-${vy}`}>
                      <circle
                        cx={vx}
                        cy={vy}
                        r={isActive ? 4.8 : 3.8}
                        fill="var(--cs-bg)"
                        stroke={color}
                        strokeWidth={1.6}
                      />
                      <circle cx={vx} cy={vy} r={1.6} fill={color} />
                    </g>
                  ))}

                  {/* Hub Entry Terminal */}
                  <circle cx={end[0]} cy={end[1] - 2} r={4} fill={color} />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Mobile / Tablet Vertical Connector Line into Hub */}
        <div
          aria-hidden="true"
          className="pointer-events-none flex h-12 justify-center lg:hidden"
        >
          <svg viewBox="0 0 24 48" className="h-full w-6 overflow-visible">
            <path
              d="M 12 0 L 12 48"
              fill="none"
              stroke="var(--cs-divider)"
              strokeWidth={2}
            />
            <path
              d="M 12 0 L 12 48"
              pathLength={1000}
              fill="none"
              stroke="var(--cs-accent)"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeDasharray="220 1000"
              className="animate-pcb-pulse"
            />
            <circle
              cx={12}
              cy={24}
              r={3.5}
              fill="var(--cs-bg)"
              stroke="var(--cs-accent)"
              strokeWidth={1.6}
            />
          </svg>
        </div>

        {/* ==================== 24+ TECHNOLOGIES HUB BELOW BOTH ROWS ==================== */}
        <motion.div
          initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
          animate={
            inView || reduced
              ? { opacity: 1, scale: 1 }
              : { opacity: 0, scale: 0.98 }
          }
          transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="flex justify-center"
        >
          <div data-bg-clear="soft" className="relative">
            <LiquidCard
              interactive={false}
              className={cn(
                "rounded-2xl px-6 py-4 transition-colors duration-300 sm:rounded-full sm:px-10 sm:py-5",
                hoveredCol !== null && "border-accent/60"
              )}
            >
              <div className="flex flex-wrap items-center justify-center gap-4 text-center sm:gap-5 sm:text-left">
                <span className="font-heading text-3xl leading-none font-semibold tabular-nums copper-gradient-text sm:text-4xl">
                  {TOTAL_SKILLS}+
                </span>

                <span
                  aria-hidden="true"
                  className="hidden h-8 w-px sm:inline-block"
                  style={{ backgroundColor: "var(--cs-divider)" }}
                />

                <div className="space-y-0.5">
                  <p className="font-heading text-sm font-semibold text-foreground sm:text-base">
                    Technologies &amp; Tools
                  </p>
                  <p className="font-sans text-xs text-muted sm:text-[13px]">
                    Unified across {skillGroups.length} engineering domains
                  </p>
                </div>
              </div>
            </LiquidCard>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

interface SkillGroupCardProps {
  group: SkillGroup;
  tone: "copper" | "steel";
  highlighted?: boolean;
}

function SkillGroupCard({
  group,
  tone,
  highlighted = false,
}: SkillGroupCardProps) {
  return (
    <LiquidCard
      className={cn(
        "h-full p-4 sm:p-6",
        highlighted &&
        (tone === "copper"
          ? "border-accent/60"
          : "border-accent-secondary/60")
      )}
    >
      <div className="space-y-4">
        {/* Card Header */}
        <div className="flex items-center justify-center gap-2 sm:justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className={cn(
                "h-2 w-2 shrink-0 rounded-full",
                tone === "copper" ? "bg-accent" : "bg-accent-secondary"
              )}
            />
            <h3 className="font-heading truncate text-lg font-semibold text-foreground sm:text-xl">
              {group.title}
            </h3>
          </div>

          {group.tag ? (
            <span
              className="shrink-0 rounded-full px-2.5 py-0.5 font-sans text-xs font-medium capitalize"
              style={{
                backgroundColor: "var(--cs-pill-bg)",
                color: "var(--cs-pill-text)",
              }}
            >
              {group.tag}
            </span>
          ) : (
            <span className="shrink-0 font-sans text-xs font-medium text-muted sm:text-sm">
              {group.items.length}
            </span>
          )}
        </div>

        {/* 3-Column Icon-Above-Label Tile Grid */}
        <ul className="grid grid-cols-3 gap-x-2 gap-y-3.5 pt-1 sm:gap-x-3 sm:gap-y-4">
          {group.items.map((item) => (
            <li
              key={item.name}
              className="group/tile flex flex-col items-center gap-1.5 text-center sm:gap-2"
            >
              <span
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-200 group-hover/tile:-translate-y-0.5 group-hover/tile:border-accent/55 sm:h-12 sm:w-12",
                  tone === "copper"
                    ? "text-accent group-hover/tile:text-foreground"
                    : "text-accent-secondary group-hover/tile:text-foreground"
                )}
                style={{
                  borderColor: "var(--cs-divider)",
                  backgroundColor: "var(--cs-control-bg)",
                }}
              >
                <TechIcon
                  name={item.name}
                  icon={item.icon}
                  glyph={item.glyph}
                  size={22}
                />
              </span>
              <span className="w-full font-sans text-xs leading-tight font-medium text-muted transition-colors group-hover/tile:text-foreground sm:text-[13px]">
                {item.short ?? item.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </LiquidCard>
  );
}
