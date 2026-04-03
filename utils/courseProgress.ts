import type { Course } from "../store/courses/CoursesContext";

/**
 * Creates a stable lesson count for a course using available public API fields.
 * Keeps progress consistent across restarts without requiring backend lesson data.
 */
export function estimateCourseLessons(course: Course): number {
  const fromPrice = Number(course.raw.price ?? 0);
  if (Number.isFinite(fromPrice) && fromPrice > 0) {
    return Math.min(16, Math.max(4, Math.round(fromPrice / 25)));
  }

  const words = course.description.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(12, Math.max(4, Math.round(words / 12)));
}
