"use client";

import { useEffect } from "react";

const SINGLE = "[data-reveal]";
const GROUP = "[data-reveal-group]";

/** Delay between siblings that enter the viewport in the same frame. */
const STAGGER_MS = 60;
/** Cap so a long batch (e.g. a 16-card grid) never waits more than ~0.4s. */
const MAX_STAGGER_STEPS = 7;

/**
 * Scroll reveal, mounted once in the root layout.
 *
 * - `[data-reveal]`: the element fades up the first time it scrolls into view.
 * - `[data-reveal-group]`: each direct child is observed on its own, so only
 *   the cards that are actually visible animate. Children that enter in the
 *   same frame are staggered by DOM order.
 *
 * Revealed state is a `data-revealed` attribute (not a class) so React
 * re-rendering a dynamic `className` never wipes it and re-hides the element.
 * Elements reveal once and are unobserved, so scrolling back up never replays.
 * The CSS in globals.css does the animating; it only hides content when the
 * `nc-js` class is on <html>, so no-JS visitors always see everything.
 */
export function ScrollReveal() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const reveal = (el: Element, delayMs: number) => {
      if (delayMs > 0) (el as HTMLElement).style.setProperty("--nc-reveal-delay", `${delayMs}ms`);
      el.setAttribute("data-revealed", "");
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target)
          .sort((a, b) =>
            a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
          );

        // Stagger per parent group, so two groups revealing together each start at 0.
        const stepByParent = new Map<Element | null, number>();
        for (const el of visible) {
          io.unobserve(el);
          const isGroupItem = el.parentElement?.hasAttribute("data-reveal-group") ?? false;
          let delay = 0;
          if (isGroupItem && !reduceMotion) {
            const step = stepByParent.get(el.parentElement) ?? 0;
            stepByParent.set(el.parentElement, step + 1);
            delay = Math.min(step, MAX_STAGGER_STEPS) * STAGGER_MS;
          }
          reveal(el, delay);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );

    const observe = (el: Element) => {
      if (!el.hasAttribute("data-revealed")) io.observe(el);
    };

    const watch = (root: ParentNode) => {
      if (root instanceof Element) {
        if (root.matches(SINGLE)) observe(root);
        if (root.matches(GROUP)) Array.from(root.children).forEach(observe);
        if (root.parentElement?.matches(GROUP)) observe(root);
      }
      root.querySelectorAll(SINGLE).forEach(observe);
      root.querySelectorAll(GROUP).forEach((group) => Array.from(group.children).forEach(observe));
    };
    watch(document);

    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (node instanceof Element) watch(node);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
