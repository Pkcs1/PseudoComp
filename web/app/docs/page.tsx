import type { Metadata } from "next";
import { DocsView } from "@/components/docs/docs-view";

export const metadata: Metadata = {
  title: "Referensi, Cheatsheet & Kuis Kilat PseudoComp",
  description:
    "Cheatsheet sintaks PseudoComp, 9 tingkat presedensi operator, kuis kilat 15 soal interaktif, spesifikasi formal EBNF, dan paritas Go.",
};

export default function DocsPage() {
  return <DocsView />;
}
