"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface CountUpProps {
  to: number;
  decimals?: number;
  duration?: number;
  start?: boolean;
  className?: string;
}

export function CountUp({
  to,
  decimals = 0,
  duration = 1100,
  start = true,
  className,
}: CountUpProps) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start || reduced) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // Ease-out cubic for snappy, smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(to * eased);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [to, duration, start, reduced]);

  const displayed = reduced ? to : start ? value : 0;

  return (
    <span className={className}>
      {displayed.toFixed(decimals)}
    </span>
  );
}

