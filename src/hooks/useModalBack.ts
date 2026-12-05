"use client";

import { useEffect, useRef } from "react";

let modalSeq = 0;

/**
 * Allows mobile users to press the browser Back button to close an open modal/lightbox
 * instead of navigating away from the portfolio.
 * Defers history push by one macrotask so React 19 Strict Mode's synchronous
 * dev double-mount cleanup doesn't queue a spurious `popstate` that immediately closes the modal.
 */
export function useModalBack(open: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;

    const modalId = ++modalSeq;
    let attached = false;
    let closedByPop = false;

    const handlePopState = () => {
      if (!attached) return;
      closedByPop = true;
      onCloseRef.current();
    };

    const timer = window.setTimeout(() => {
      attached = true;
      window.history.pushState({ portfolioModal: modalId }, "");
      window.addEventListener("popstate", handlePopState);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      if (!attached) return;
      window.removeEventListener("popstate", handlePopState);
      if (!closedByPop && window.history.state?.portfolioModal === modalId) {
        window.history.back();
      }
    };
  }, [open]);
}
