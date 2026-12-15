"use client";

import { useEffect, useState } from "react";

export type AnimatedPresenceStage = "enter" | "exit";

export interface AnimatedPresenceState {
  mounted: boolean;
  stage: AnimatedPresenceStage;
}

/**
 * Keeps an overlay, modal, or drawer mounted through its CSS exit animation
 * without synchronous setState inside useEffect (React 19 ESLint clean).
 * Rapidly re-opening cancels any pending unmount timer.
 */
export function useAnimatedPresence(
  open: boolean,
  exitMs = 180
): AnimatedPresenceState {
  const [latched, setLatched] = useState(open);

  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => {
        setLatched(true);
      });
      return () => cancelAnimationFrame(raf);
    }

    const timer = setTimeout(() => {
      setLatched(false);
    }, exitMs);
    return () => clearTimeout(timer);
  }, [open, exitMs]);

  return {
    mounted: open || latched,
    stage: open ? "enter" : "exit",
  };
}
