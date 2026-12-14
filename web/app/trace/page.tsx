import { Suspense } from "react";
import type { Metadata } from "next";
import { TraceDebuggerView } from "@/components/trace/trace-debugger-view";

export const metadata: Metadata = {
  title: "Tabel Trace & Kamus Debugger | PseudoComp Alpro 1",
  description:
    "Visual debugger layar penuh untuk melacak eksekusi pseudocode Alpro 1 baris demi baris, frame perulangan TraceLoopFrame, dan snapshot slot memori Kamus.",
};

function TraceFallback() {
  return (
    <div className="flex h-dvh flex-col bg-[var(--nc-bg-canvas)] text-[var(--nc-fg)]">
      <div className="h-14 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]" />
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="flex items-center gap-3 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-5 py-3 text-sm text-[var(--nc-fg-muted)]">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[var(--nc-brand)]" />
          <span className="font-mono">Memuat Trace Debugger...</span>
        </div>
      </div>
    </div>
  );
}

export default function TracePage() {
  return (
    <Suspense fallback={<TraceFallback />}>
      <TraceDebuggerView />
    </Suspense>
  );
}
