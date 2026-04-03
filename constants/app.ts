/** Product rules shared across providers (notifications, analytics, etc.). */
export const APP_RULES = {
  /** Local notification when bookmark count reaches this value */
  bookmarksMilestoneCount: 5,
  /** Courses fetched per request (pagination / infinite scroll) */
  catalogPageSize: 10,
} as const;
