import type { PropsWithChildren } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { APP_RULES } from "../../constants/app";
import { STRINGS } from "../../constants/strings";
import { fetchCourses, fetchInstructors, type RandomProduct, type RandomUser } from "../../services/api/public";
import { isApiSuccess } from "../../services/api/types";
import { pickCourseImageUrl } from "../../utils/courseImage";
import { loadCoursesCatalogCache, saveCoursesCatalogCache } from "./courseCacheStorage";
import type { Course } from "./types";

export type { Course };

type CoursesState = {
  items: Course[];
  status: "idle" | "loading" | "refreshing" | "error";
  errorMessage: string | null;
  hasMore: boolean;
};

type CoursesContextValue = CoursesState & {
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  getById: (id: string) => Course | null;
};

const CoursesContext = createContext<CoursesContextValue | null>(null);

const PAGE_SIZE = APP_RULES.catalogPageSize;

function pickInstructorName(u: RandomUser): string {
  const first = u.name?.first?.trim();
  const last = u.name?.last?.trim();
  const name = [first, last].filter(Boolean).join(" ").trim();
  return name || STRINGS.courses.instructorFallback;
}

function mapCourses(products: RandomProduct[], instructors: RandomUser[]): Course[] {
  return products.map((p, idx) => {
    const instructor = instructors[idx % Math.max(instructors.length, 1)];
    const id = String(p.id ?? idx);
    const out: Course = {
      id,
      title: p.title?.trim() || STRINGS.courses.untitledCourse,
      description: p.description?.trim() || STRINGS.courses.noDescription,
      instructorName: instructor ? pickInstructorName(instructor) : STRINGS.courses.instructorFallback,
      raw: p,
    };
    const img = pickCourseImageUrl(p, instructor);
    if (img) out.thumbnail = img;
    return out;
  });
}

export function CoursesProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<Course[]>([]);
  const [status, setStatus] = useState<CoursesState["status"]>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const appendInFlight = useRef(false);
  /** After any network fetch, ignore async cache hydrate so it cannot overwrite a fresh page. */
  const networkSeededRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cached = await loadCoursesCatalogCache();
      if (cancelled || networkSeededRef.current) return;
      if (cached?.items?.length) {
        setItems(cached.items);
        setSkip(cached.skip ?? cached.items.length);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchPage = useCallback(async (nextSkip: number, mode: "refresh" | "append") => {
    networkSeededRef.current = true;
    setErrorMessage(null);
    setStatus(mode === "refresh" ? "refreshing" : "loading");
    try {
      const [insEnv, coursesEnv] = await Promise.all([
        fetchInstructors(PAGE_SIZE),
        fetchCourses(PAGE_SIZE, nextSkip),
      ]);

      if (!isApiSuccess(insEnv) || !isApiSuccess(coursesEnv)) {
        throw new Error(STRINGS.courses.fetchFailed);
      }

      const instructors = (insEnv.data as any)?.data as RandomUser[] | undefined;
      const products = (coursesEnv.data as any)?.data as RandomProduct[] | undefined;
      const mapped = mapCourses(products ?? [], instructors ?? []);
      const newSkip = nextSkip + mapped.length;

      setItems((prev) => {
        const next = mode === "refresh" ? mapped : [...prev, ...mapped];
        void saveCoursesCatalogCache(next, newSkip);
        return next;
      });
      setSkip(newSkip);
      setHasMore(mapped.length === PAGE_SIZE);
      setStatus("idle");
    } catch (e) {
      setStatus("error");
      setErrorMessage(e instanceof Error ? e.message : STRINGS.courses.unknownError);
    }
  }, []);

  const refresh = useCallback(async () => {
    setSkip(0);
    setHasMore(true);
    await fetchPage(0, "refresh");
  }, [fetchPage]);

  const loadMore = useCallback(async () => {
    if (status === "loading" || status === "refreshing" || !hasMore || appendInFlight.current) return;
    appendInFlight.current = true;
    try {
      await fetchPage(skip, "append");
    } finally {
      appendInFlight.current = false;
    }
  }, [fetchPage, hasMore, skip, status]);

  const getById = useCallback(
    (id: string) => items.find((c) => c.id === id) ?? null,
    [items]
  );

  const value = useMemo<CoursesContextValue>(
    () => ({ items, status, errorMessage, hasMore, refresh, loadMore, getById }),
    [errorMessage, getById, hasMore, items, loadMore, refresh, status]
  );

  return <CoursesContext.Provider value={value}>{children}</CoursesContext.Provider>;
}

export function useCourses() {
  const ctx = useContext(CoursesContext);
  if (!ctx) throw new Error("useCourses must be used within CoursesProvider");
  return ctx;
}

