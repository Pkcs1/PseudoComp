import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProblemJudgeView } from "@/components/problems/problem-judge-view";
import {
  PROBLEMS,
  TOPIC_GROUPS,
  getAdjacentProblems,
  getProblemById,
} from "@/lib/curriculum";

interface ProblemPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams(): Array<{ id: string }> {
  return PROBLEMS.map((problem) => ({ id: problem.id }));
}

export async function generateMetadata({
  params,
}: ProblemPageProps): Promise<Metadata> {
  const { id } = await params;
  const problem = getProblemById(id);
  if (!problem) {
    return {
      title: "Soal Tidak Ditemukan — PseudoComp",
    };
  }
  return {
    title: `${problem.id}. ${problem.title} — PseudoComp`,
    description: `${problem.weekLabel} (${problem.code}) · Latihan pseudocode Alpro 1 CAK1BAB3 dengan Judge otomatis, Tabel Trace, dan transpilasi Go.`,
  };
}

export default async function ProblemPage({ params }: ProblemPageProps) {
  const { id } = await params;
  const problem = getProblemById(id);

  if (!problem) {
    notFound();
  }

  const { prev, next } = getAdjacentProblems(problem.id);
  const topic = TOPIC_GROUPS.find((g) => g.code === problem.code) ?? null;

  return (
    <ProblemJudgeView
      key={problem.id}
      problem={problem}
      topic={topic}
      prevProblem={prev ? { id: prev.id, title: prev.title } : null}
      nextProblem={next ? { id: next.id, title: next.title } : null}
    />
  );
}
