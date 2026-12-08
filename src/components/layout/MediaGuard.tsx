"use client";

import { useEffect } from "react";

/**
 * Lightweight client-side image guard:
 * blocks right-click save & drag-to-desktop on images/certificates while
 * keeping static assets served directly from edge CDN cache and leaving
 * explicit `<a download>` resume links working normally.
 */
export function MediaGuard() {
  useEffect(() => {
    const onContextMenu = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("img, picture, canvas")) {
        event.preventDefault();
      }
    };

    const onDragStart = (event: DragEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("img, picture, canvas")) {
        event.preventDefault();
      }
    };

    document.addEventListener("contextmenu", onContextMenu, true);
    document.addEventListener("dragstart", onDragStart, true);

    return () => {
      document.removeEventListener("contextmenu", onContextMenu, true);
      document.removeEventListener("dragstart", onDragStart, true);
    };
  }, []);

  return null;
}

