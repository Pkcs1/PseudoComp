import type { Metadata } from "next";
import { CoursesCatalogView } from "@/components/courses/courses-catalog-view";

export const metadata: Metadata = {
  title: "Katalog Kursus & Jalur Belajar PseudoComp",
  description:
    "4 jalur kurikulum terstruktur PseudoComp: Dasar Pseudocode, Percabangan & Perulangan, Tipe Bentukan Struct, dan Jembatan ke Go.",
};

export default function CoursesPage() {
  return <CoursesCatalogView />;
}
