import { Suspense } from "react";
import type { Metadata } from "next";
import { Workspace } from "@/components/sandbox/workspace";

export const metadata: Metadata = {
  title: "Sandbox IDE & Go Transpiler | PseudoComp Alpro 1",
  description:
    "Multi-tab Pseudocode Alpro 1 Sandbox IDE dengan 36 contoh kurikulum CAK1BAB3, Error Lens, Terminal interaktif, Tabel Trace, dan transpilasi Go 1:1.",
};

function SandboxFallback() {
  return (
    <div className="flex h-dvh flex-col bg-[var(--nc-bg-canvas)] text-[var(--nc-fg)]">
      <div className="h-14 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]" />
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="flex items-center gap-3 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-5 py-3 text-sm text-[var(--nc-fg-muted)]">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[var(--nc-emerald)]" />
          <span className="font-mono">Memuat Sandbox IDE...</span>
        </div>
      </div>
    </div>
  );
}

export default function SandboxPage() {
  return (
    <Suspense fallback={<SandboxFallback />}>
      <Workspace />
    </Suspense>
  );
}
