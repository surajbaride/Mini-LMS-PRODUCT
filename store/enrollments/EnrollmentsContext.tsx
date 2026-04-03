import type { PropsWithChildren } from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { STORAGE_KEYS } from "../../constants/storageKeys";
import { getJson, setJson } from "../../services/storage/async";

type EnrollmentsContextValue = {
  enrolledIds: Set<string>;
  isEnrolled: (id: string) => boolean;
  enroll: (id: string) => Promise<void>;
  unenroll: (id: string) => Promise<void>;
  toggleEnrollment: (id: string) => Promise<void>;
  count: number;
};

const EnrollmentsContext = createContext<EnrollmentsContextValue | null>(null);

export function EnrollmentsProvider({ children }: PropsWithChildren) {
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cached = await getJson<string[]>(STORAGE_KEYS.enrollmentsCourseIds);
      if (cancelled) return;
      setEnrolledIds(new Set(cached ?? []));
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<EnrollmentsContextValue>(() => {
    async function persist(next: Set<string>) {
      await setJson(STORAGE_KEYS.enrollmentsCourseIds, Array.from(next));
    }

    async function update(mutator: (next: Set<string>) => void) {
      setEnrolledIds((prev) => {
        const next = new Set(prev);
        mutator(next);
        void persist(next);
        return next;
      });
    }

    return {
      enrolledIds,
      count: enrolledIds.size,
      isEnrolled: (id) => enrolledIds.has(id),
      enroll: async (id) => {
        await update((next) => next.add(id));
      },
      unenroll: async (id) => {
        await update((next) => next.delete(id));
      },
      toggleEnrollment: async (id) => {
        await update((next) => {
          if (next.has(id)) next.delete(id);
          else next.add(id);
        });
      },
    };
  }, [enrolledIds]);

  return <EnrollmentsContext.Provider value={value}>{children}</EnrollmentsContext.Provider>;
}

export function useEnrollments() {
  const ctx = useContext(EnrollmentsContext);
  if (!ctx) throw new Error("useEnrollments must be used within EnrollmentsProvider");
  return ctx;
}
