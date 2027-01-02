import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MathExerciseView } from "@/components/math-syntax/math-exercise-view";
import { MATH_SETS } from "@/lib/math-syntax/sets";

interface MathSetPageProps {
  params: Promise<{ setId: string }>;
}

export function generateStaticParams(): Array<{ setId: string }> {
  return MATH_SETS.map((set) => ({ setId: set.id }));
}

export async function generateMetadata({
  params,
}: MathSetPageProps): Promise<Metadata> {
  const { setId } = await params;
  const set = MATH_SETS.find((s) => s.id === setId);
  if (!set) {
    return {
      title: "Set Latihan Tidak Ditemukan — PseudoComp",
    };
  }
  return {
    title: `${set.title.id} · Sintaks Matematika — PseudoComp`,
    description: set.description.id,
  };
}

export default async function MathSetPage({ params }: MathSetPageProps) {
  const { setId } = await params;
  const index = MATH_SETS.findIndex((s) => s.id === setId);
  const set = MATH_SETS[index];

  if (!set) {
    notFound();
  }

  const next = MATH_SETS[index + 1];

  return (
    <MathExerciseView
      key={set.id}
      set={set}
      nextSet={next ? { id: next.id, title: next.title } : null}
    />
  );
}
