"use client";

import { useEffect, useRef } from "react";

/**
 * Allows mobile users to press the browser Back button to close an open modal/lightbox
 * instead of navigating away from the portfolio.
 */
export function useModalBack(open: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;

    const stateMarker = { portfolioModal: true };
    let closedByPop = false;
    window.history.pushState(stateMarker, "");

    const handlePopState = () => {
      closedByPop = true;
      onCloseRef.current();
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      if (!closedByPop && window.history.state?.portfolioModal) {
        window.history.back();
      }
    };
  }, [open]);
}

