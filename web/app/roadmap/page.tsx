import { Suspense } from "react";
import { RoadmapView } from "@/components/roadmap/roadmap-view";

function RoadmapFallback() {
  return (
    <div className="flex h-dvh w-full flex-col bg-[var(--nc-bg-canvas)] text-[var(--nc-fg)]">
      <div className="h-14 shrink-0 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]" />
      <div className="nc-dot-grid flex flex-1 items-center justify-center">
        <div className="rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-panel)] px-5 py-3 text-xs font-semibold text-[var(--nc-fg-muted)] shadow-sm">
          Memuat Peta Belajar PseudoComp...
        </div>
      </div>
    </div>
  );
}

export default function RoadmapPage() {
  return (
    <Suspense fallback={<RoadmapFallback />}>
      <RoadmapView />
    </Suspense>
  );
}
