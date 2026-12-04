import * as React from "react";
import { cn } from "@/lib/cn";

export interface LiquidCardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export function LiquidCard({
  className,
  children,
  interactive = true,
  ...props
}: LiquidCardProps) {
  return (
    <div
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
