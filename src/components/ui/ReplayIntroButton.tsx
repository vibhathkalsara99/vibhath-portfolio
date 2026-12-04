"use client";

import { RotateCcw } from "lucide-react";
import { useIntro } from "@/components/providers/IntroProvider";

export function ReplayIntroButton() {
  const { replayIntro } = useIntro();

  return (
    <button
      type="button"
      onClick={replayIntro}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--cs-glass-border)] bg-[var(--cs-control-bg)] px-3 py-1 font-sans text-xs font-medium text-muted transition hover:border-accent hover:text-foreground"
    >
      <RotateCcw className="h-3 w-3 text-accent" aria-hidden="true" />
      <span>Replay Intro</span>
    </button>
  );
}

