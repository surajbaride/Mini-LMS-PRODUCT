import type { PropsWithChildren } from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { STORAGE_KEYS } from "../../constants/storageKeys";
import { getJson, setJson } from "../../services/storage/async";

type CourseProgress = {
  completedLessons: number;
  totalLessons: number;
};

type ProgressMap = Record<string, CourseProgress>;

type CourseProgressContextValue = {
  progressByCourseId: ProgressMap;
  getProgress: (courseId: string) => CourseProgress;
  initializeCourse: (courseId: string, totalLessons: number) => Promise<void>;
  markNextLessonComplete: (courseId: string, totalLessons: number) => Promise<void>;
};

const EMPTY_PROGRESS: CourseProgress = { completedLessons: 0, totalLessons: 0 };

const CourseProgressContext = createContext<CourseProgressContextValue | null>(null);

export function CourseProgressProvider({ children }: PropsWithChildren) {
  const [progressByCourseId, setProgressByCourseId] = useState<ProgressMap>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cached = await getJson<ProgressMap>(STORAGE_KEYS.coursesProgressV1);
      if (cancelled) return;
      setProgressByCourseId(cached ?? {});
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<CourseProgressContextValue>(() => {
    async function persist(next: ProgressMap) {
      await setJson(STORAGE_KEYS.coursesProgressV1, next);
    }

    return {
      progressByCourseId,
      getProgress: (courseId) => progressByCourseId[courseId] ?? EMPTY_PROGRESS,
      initializeCourse: async (courseId, totalLessons) => {
        setProgressByCourseId((prev) => {
          const safeTotal = Math.max(1, totalLessons);
          if (prev[courseId]?.totalLessons === safeTotal) return prev;
          const next: ProgressMap = {
            ...prev,
            [courseId]: {
              completedLessons: Math.min(prev[courseId]?.completedLessons ?? 0, safeTotal),
              totalLessons: safeTotal,
            },
          };
          void persist(next);
          return next;
        });
      },
      markNextLessonComplete: async (courseId, totalLessons) => {
        setProgressByCourseId((prev) => {
          const safeTotal = Math.max(1, totalLessons);
          const current = prev[courseId] ?? { completedLessons: 0, totalLessons: safeTotal };
          const nextValue: CourseProgress = {
            completedLessons: Math.min(safeTotal, current.completedLessons + 1),
            totalLessons: safeTotal,
          };
          const next: ProgressMap = { ...prev, [courseId]: nextValue };
          void persist(next);
          return next;
        });
      },
    };
  }, [progressByCourseId]);

  return <CourseProgressContext.Provider value={value}>{children}</CourseProgressContext.Provider>;
}

export function useCourseProgress() {
  const ctx = useContext(CourseProgressContext);
  if (!ctx) throw new Error("useCourseProgress must be used within CourseProgressProvider");
  return ctx;
}
