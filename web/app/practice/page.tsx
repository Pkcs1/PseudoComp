import { Suspense } from "react";
import type { Metadata } from "next";
import { PracticeView } from "@/components/practice/practice-view";

export const metadata: Metadata = {
  title: "Latihan 143 Soal PseudoComp",
  description:
    "Bank soal terstruktur dengan 9 topik accordion, 4 jalur belajar (Inti 15, Essential 50, Semua 143, Latihan Ujian), bookmark bintang, dan progres lokal.",
};

function PracticeLoadingFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--nc-bg-canvas)] text-sm text-[var(--nc-fg-muted)]">
      Memuat bank soal PseudoComp...
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<PracticeLoadingFallback />}>
      <PracticeView />
    </Suspense>
  );
}
