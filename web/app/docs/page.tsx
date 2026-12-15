import type { Metadata } from "next";
import { DocsView } from "@/components/docs/docs-view";

export const metadata: Metadata = {
  title: "Referensi, Cheatsheet & Kuis Kilat Alpro 1 | PseudoComp",
  description:
    "Cheatsheet sintaks Alpro 1 (CAK1BAB3), 9 tingkat presedensi operator, kuis kilat 15 soal interaktif, spesifikasi formal EBNF, dan paritas Go.",
};

export default function DocsPage() {
  return <DocsView />;
}
