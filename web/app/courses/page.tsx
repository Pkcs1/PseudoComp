import type { Metadata } from "next";
import { CoursesCatalogView } from "@/components/courses/courses-catalog-view";

export const metadata: Metadata = {
  title: "Katalog Kursus & Jalur Kuliah Alpro 1 | PseudoComp",
  description:
    "4 jalur kurikulum terstruktur Alpro 1 (CAK1BAB3 Telkom University): Dasar Pseudocode, Percabangan & Perulangan, Tipe Bentukan Struct, dan Jembatan ke Go.",
};

export default function CoursesPage() {
  return <CoursesCatalogView />;
}
