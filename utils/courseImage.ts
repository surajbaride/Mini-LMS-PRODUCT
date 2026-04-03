import type { RandomProduct, RandomUser } from "../services/api/public";

/** Prefer HTTPS on Android production builds (cleartext HTTP is blocked by default). */
export function normalizeImageUrl(raw: string | undefined | null): string | undefined {
  if (raw == null || typeof raw !== "string") return undefined;
  const u = raw.trim();
  if (!u) return undefined;
  if (u.startsWith("//")) return `https:${u}`;
  if (/^http:\/\//i.test(u)) return `https://${u.slice(7)}`;
  return u;
}

function firstNonEmptyString(...vals: unknown[]): string | undefined {
  for (const v of vals) {
    if (typeof v === "string" && v.trim().length > 0) return v.trim();
  }
  return undefined;
}

function candidateUrlsFromProduct(p: RandomProduct): string[] {
  const raw = p as RandomProduct & {
    image?: string;
    url?: string;
    images?: string[] | string;
    photo?: string;
  };

  const fromImages = Array.isArray(raw.images)
    ? raw.images
    : typeof raw.images === "string"
      ? [raw.images]
      : [];

  return [
    raw.thumbnail,
    raw.image,
    raw.photo,
    raw.url,
    ...fromImages,
  ].filter((x): x is string => typeof x === "string" && x.length > 0);
}

function instructorFallback(u: RandomUser | undefined): string | undefined {
  if (!u?.picture) return undefined;
  return firstNonEmptyString(u.picture.large, u.picture.medium, u.picture.thumbnail);
}

/**
 * Picks the best display image for a course (API + instructor avatar fallback).
 */
export function pickCourseImageUrl(product: RandomProduct, instructor?: RandomUser): string | undefined {
  for (const c of candidateUrlsFromProduct(product)) {
    const n = normalizeImageUrl(c);
    if (n) return n;
  }
  const ins = normalizeImageUrl(instructorFallback(instructor));
  return ins;
}
