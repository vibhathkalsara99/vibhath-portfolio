"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/cn";

const emptySubscribe = () => () => {};

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = isMounted ? resolvedTheme === "dark" : true;

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition hover:opacity-90 cursor-pointer",
        "border border-[var(--cs-glass-border)] bg-[var(--cs-control-bg)] text-foreground",
        className
      )}
    >
      {isDark ? (
        <Moon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
      ) : (
        <Sun className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
      )}
      <span>{isDark ? "Dark" : "Light"}</span>
    </button>
  );
}

