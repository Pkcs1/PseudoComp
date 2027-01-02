"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useT } from "@/lib/locale";

export function CopyButton({
  text,
  label,
  ariaLabel,
}: {
  text: string;
  label?: string;
  ariaLabel?: string;
}) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? undefined : ariaLabel}
      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-mono text-[11px] text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-[var(--nc-emerald)]" />
          <span className="text-[var(--nc-emerald-bright)]">{t.common.copied}</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          <span>{label ?? t.common.copy}</span>
        </>
      )}
    </button>
  );
}
