"use client";

import { useEffect } from "react";

const SELECTOR = "[data-reveal], [data-reveal-group]";

/**
 * Adds `.is-revealed` to any `[data-reveal]` / `[data-reveal-group]` element the
 * first time it scrolls into view. The CSS in globals.css does the animating.
 * Mounted once in the root layout; a MutationObserver picks up elements that
 * appear after client-side navigation.
 */
export function ScrollReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    const watch = (root: ParentNode) => {
      root.querySelectorAll(SELECTOR).forEach((el) => {
        if (!el.classList.contains("is-revealed")) io.observe(el);
      });
    };
    watch(document);

    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches(SELECTOR)) io.observe(node);
          watch(node);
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
