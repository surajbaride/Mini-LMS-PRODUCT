/** Single source of truth for persisted keys — avoids typos and scattered literals. */
export const STORAGE_KEYS = {
  authUser: "auth.user",
  bookmarksCourseIds: "bookmarks.courseIds",
  /** Slim JSON only (v3). Older keys removed on load to free quota. */
  coursesCache: "courses.cache.v3",
  coursesProgressV1: "courses.progress.v1",
  enrollmentsCourseIds: "enrollments.courseIds",
  activityLastSeenMs: "activity.lastSeenMs",
  accessToken: "auth.accessToken",
  refreshToken: "auth.refreshToken",
  preferences: "preferences.v1",
} as const;
