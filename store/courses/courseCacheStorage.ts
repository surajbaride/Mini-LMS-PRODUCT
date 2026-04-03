import { STORAGE_KEYS } from "../../constants/storageKeys";
import type { RandomProduct } from "../../services/api/public";
import { getJson, remove, setJson } from "../../services/storage/async";
import type { Course } from "./types";

const LEGACY_COURSES_CACHE_KEYS = ["courses.cache.v1", "courses.cache.v2"] as const;

/** Keeps Web AsyncStorage well under quota when descriptions are huge */
const MAX_DESCRIPTION_CHARS = 3500;

export type CoursesCachePayloadV3 = {
  v: 3;
  skip: number;
  items: SlimPersistedCourse[];
};

/** Persisted row: no huge API payload — only fields the UI needs (fixes AsyncStorage / Web quota). */
export type SlimPersistedCourse = {
  id: string;
  title: string;
  description: string;
  thumbnail?: string;
  instructorName: string;
  brand?: string;
  category?: string;
  price?: number;
  productId?: number;
};

function toSlim(c: Course): SlimPersistedCourse {
  const desc = c.description;
  const description =
    desc.length > MAX_DESCRIPTION_CHARS ? `${desc.slice(0, MAX_DESCRIPTION_CHARS)}…` : desc;
  const out: SlimPersistedCourse = {
    id: c.id,
    title: c.title,
    description,
    instructorName: c.instructorName,
  };
  if (c.thumbnail !== undefined) out.thumbnail = c.thumbnail;
  if (c.raw.brand !== undefined) out.brand = c.raw.brand;
  if (c.raw.category !== undefined) out.category = c.raw.category;
  if (c.raw.price !== undefined) out.price = c.raw.price;
  if (typeof c.raw.id === "number") out.productId = c.raw.id;
  return out;
}

function toCourse(s: SlimPersistedCourse): Course {
  const raw: RandomProduct = {
    title: s.title,
    description: s.description,
  };
  if (s.productId !== undefined) raw.id = s.productId;
  if (s.thumbnail !== undefined) raw.thumbnail = s.thumbnail;
  if (s.brand !== undefined) raw.brand = s.brand;
  if (s.category !== undefined) raw.category = s.category;
  if (s.price !== undefined) raw.price = s.price;

  const course: Course = {
    id: s.id,
    title: s.title,
    description: s.description,
    instructorName: s.instructorName,
    raw,
  };
  if (s.thumbnail !== undefined) course.thumbnail = s.thumbnail;
  return course;
}

/** Drop old fat caches once (they can exceed Web ~5MB quota). */
export async function clearLegacyCoursesCaches() {
  await Promise.all(LEGACY_COURSES_CACHE_KEYS.map((k) => remove(k).catch(() => undefined)));
}

export async function loadCoursesCatalogCache(): Promise<{ items: Course[]; skip: number } | null> {
  await clearLegacyCoursesCaches();
  const data = await getJson<CoursesCachePayloadV3>(STORAGE_KEYS.coursesCache);
  if (!data || data.v !== 3 || !Array.isArray(data.items) || data.items.length === 0) return null;
  return {
    items: data.items.map(toCourse),
    skip: Number.isFinite(data.skip) ? data.skip : data.items.length,
  };
}

export async function saveCoursesCatalogCache(items: Course[], skip: number) {
  const payload: CoursesCachePayloadV3 = {
    v: 3,
    skip,
    items: items.map(toSlim),
  };
  try {
    await setJson(STORAGE_KEYS.coursesCache, payload);
  } catch (e) {
    console.warn("[CoursesCatalog] cache persist failed (quota or storage error)", e);
    try {
      await remove(STORAGE_KEYS.coursesCache);
    } catch {
      /* ignore */
    }
  }
}
