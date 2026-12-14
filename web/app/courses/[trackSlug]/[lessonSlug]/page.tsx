import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseLessonView } from "@/components/courses/course-lesson-view";
import { COURSE_TRACKS, getCourseLesson } from "@/lib/curriculum";

export function generateStaticParams(): Array<{
  trackSlug: string;
  lessonSlug: string;
}> {
  return COURSE_TRACKS.flatMap((track) =>
    track.lessons.map((lesson) => ({
      trackSlug: track.slug,
      lessonSlug: lesson.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ trackSlug: string; lessonSlug: string }>;
}): Promise<Metadata> {
  const { trackSlug, lessonSlug } = await params;
  const resolved = getCourseLesson(trackSlug, lessonSlug);
  if (!resolved) {
    return {
      title: "Materi Tidak Ditemukan | PseudoComp",
    };
  }
  return {
    title: `${resolved.lesson.code} ${resolved.lesson.title} | PseudoComp`,
    description: resolved.lesson.summary,
  };
}

export default async function CourseLessonPage({
  params,
}: {
  params: Promise<{ trackSlug: string; lessonSlug: string }>;
}) {
  const { trackSlug, lessonSlug } = await params;
  const resolved = getCourseLesson(trackSlug, lessonSlug);
  if (!resolved) {
    notFound();
  }

  return (
    <CourseLessonView trackSlug={trackSlug} lessonSlug={lessonSlug} />
  );
}
