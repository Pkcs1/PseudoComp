"use client";

import { useEffect, useState } from "react";

interface TypewriterTextProps {
  text: string;
  /** Milliseconds per character. */
  speedMs?: number;
  /** Milliseconds to wait before the first character. */
  startDelayMs?: number;
}

/**
 * Types `text` out one character at a time with a blinking caret.
 * The full text is rendered invisibly underneath so the layout never shifts,
 * and screen readers always get the complete sentence.
 */
export function TypewriterText({ text, speedMs = 45, startDelayMs = 250 }: TypewriterTextProps) {
  // Progress is keyed by text so a language switch restarts from zero without a reset effect.
  const [progress, setProgress] = useState({ text, count: 0 });
  const count = progress.text === text ? progress.count : 0;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let index = 0;
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(
      () => {
        if (reduced) {
          setProgress({ text, count: text.length });
          return;
        }
        interval = setInterval(() => {
          index += 1;
          setProgress({ text, count: index });
          if (index >= text.length) clearInterval(interval);
        }, speedMs);
      },
      reduced ? 0 : startDelayMs,
    );
    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
    };
  }, [text, speedMs, startDelayMs]);

  const done = count >= text.length;

  return (
    <span className="relative block">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="invisible block">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0 block">
        {text.slice(0, count)}
        <span
          className={`ml-0.5 inline-block h-[0.9em] w-[3px] translate-y-[0.1em] rounded-[1px] bg-[var(--nc-emerald)] ${
            done ? "nc-typewriter-caret-idle" : ""
          }`}
        />
      </span>
    </span>
  );
}
