"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface LiquidCardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  specularGlare?: boolean;
}

export function LiquidCard({
  className,
  children,
  interactive = true,
  specularGlare = true,
  onMouseMove,
  ...props
}: LiquidCardProps) {
  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (specularGlare) {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      event.currentTarget.style.setProperty("--mx", `${x}%`);
      event.currentTarget.style.setProperty("--my", `${y}%`);
    }
    onMouseMove?.(event);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className={cn(
        "liquid-glass rounded-3xl",
        interactive && "liquid-glass-interactive",
        className
      )}
      {...props}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

