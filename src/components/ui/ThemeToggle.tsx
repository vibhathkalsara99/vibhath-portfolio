"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/cn";

const emptySubscribe = () => () => {};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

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

  const handleToggle = () => {
    const nextTheme = isDark ? "light" : "dark";
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const doc = document as DocumentWithViewTransition;

    if (!doc.startViewTransition || reduced) {
      setTheme(nextTheme);
      return;
    }

    doc.startViewTransition(() => {
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
      document.documentElement.style.colorScheme = nextTheme;
      flushSync(() => {
        setTheme(nextTheme);
      });
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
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

