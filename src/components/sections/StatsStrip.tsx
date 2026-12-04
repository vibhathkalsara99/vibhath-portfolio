"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { CountUp } from "@/components/ui/CountUp";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { stats } from "@/data/profile";

export function StatsStrip() {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.25 });

  return (
    <div id="stats" ref={containerRef} className="scroll-mt-24 pt-6 sm:pt-10">
      <dl className="grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-4">
        {stats.map((stat, idx) => (
          <MotionReveal key={stat.id} delay={idx * 0.06}>
            <LiquidCard className="h-full p-5 sm:p-6">
              <div className="flex h-full flex-col justify-between gap-2">
                <dt className="font-sans text-xs font-medium uppercase tracking-[0.08em] text-muted">
                  {stat.label}
                </dt>
                <dd className="font-heading text-3xl font-semibold tracking-[-0.02em] tabular-nums text-foreground sm:text-4xl">
                  <CountUp
                    to={stat.value}
                    decimals={stat.decimals}
                    start={inView}
                  />
                  {stat.suffix ? (
                    <span
                      className={
                        idx % 2 === 0 ? "text-accent" : "text-accent-secondary"
                      }
                    >
                      {stat.suffix}
                    </span>
                  ) : null}
                </dd>
                <dd className="text-xs leading-snug text-muted">{stat.note}</dd>
              </div>
            </LiquidCard>
          </MotionReveal>
        ))}
      </dl>
    </div>
  );
}

