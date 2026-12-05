"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { CountUp } from "@/components/ui/CountUp";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { stats } from "@/data/profile";
import { cn } from "@/lib/cn";

export function StatsStrip() {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.25 });

  return (
    <div id="stats" ref={containerRef} className="scroll-mt-24 pt-6 sm:pt-10">
      <dl className="grid grid-cols-2 items-stretch gap-4 lg:grid-cols-4 lg:gap-5">
        {stats.map((stat, idx) => {
          const isRatioSuffix = Boolean(stat.suffix?.startsWith("/"));
          return (
            <MotionReveal key={stat.id} delay={idx * 0.06} className="h-full">
              <LiquidCard className="flex h-full flex-col p-6 sm:p-7">
                <dt className="font-sans text-xs font-medium leading-none uppercase tracking-[0.1em] text-muted">
                  {stat.label}
                </dt>

                <dd className="mt-4 flex items-baseline whitespace-nowrap font-heading text-3xl leading-none font-semibold tracking-[-0.02em] text-foreground tabular-nums sm:text-4xl">
                  <CountUp
                    to={stat.value}
                    decimals={stat.decimals}
                    start={inView}
                  />
                  {stat.suffix ? (
                    <span
                      className={cn(
                        idx % 2 === 0 ? "text-accent" : "text-accent-secondary",
                        isRatioSuffix &&
                          "ml-1.5 font-sans text-base font-semibold sm:text-lg"
                      )}
                    >
                      {stat.suffix}
                    </span>
                  ) : null}
                </dd>

                <dd className="mt-4 font-sans text-xs leading-relaxed text-muted sm:text-[13px]">
                  {stat.note}
                </dd>
              </LiquidCard>
            </MotionReveal>
          );
        })}
      </dl>
    </div>
  );
}
