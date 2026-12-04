"use client";

import * as React from "react";

interface IntroContextValue {
  introOpen: boolean;
  introLeaving: boolean;
  startLeaving: () => void;
  finishClose: () => void;
  replayIntro: () => void;
}

const IntroContext = React.createContext<IntroContextValue | null>(null);

export function IntroProvider({ children }: { children: React.ReactNode }) {
  const [introOpen, setIntroOpen] = React.useState(true);
  const [introLeaving, setIntroLeaving] = React.useState(false);

  const startLeaving = React.useCallback(() => {
    setIntroLeaving(true);
  }, []);

  const finishClose = React.useCallback(() => {
    setIntroOpen(false);
    setIntroLeaving(false);
  }, []);

  const replayIntro = React.useCallback(() => {
    if (typeof window !== "undefined") {
      window.__portfolioLenis?.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
    }
    setIntroLeaving(false);
    setIntroOpen(true);
  }, []);

  const value = React.useMemo(
    () => ({
      introOpen,
      introLeaving,
      startLeaving,
      finishClose,
      replayIntro,
    }),
    [introOpen, introLeaving, startLeaving, finishClose, replayIntro]
  );

  return (
    <IntroContext.Provider value={value}>{children}</IntroContext.Provider>
  );
}

export function useIntro() {
  const ctx = React.useContext(IntroContext);
  if (!ctx) {
    throw new Error("useIntro must be used within an IntroProvider");
  }
  return ctx;
}

