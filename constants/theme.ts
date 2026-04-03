export const colors = {
  white: "#ffffff",

  // Brand palette (mirrors `tailwind.config.js`).
  brand50: "#eef2ff",
  brand100: "#e0e7ff",
  brand500: "#6366f1",
  brand600: "#4f46e5",
  brand700: "#4338ca",
  brand900: "#312e81",

  // Neutrals used for icons/inputs.
  neutral500: "#737373",
  neutral600: "#4b5563",
  neutral700: "#374151",
  neutral800: "#1f2937",
  neutral900: "#111827",

  inputPlaceholder: "#a3a3a3",
  iconMuted: "#9ca3af",

  // Semantic accents.
  emerald600: "#059669",
  emerald500: "#10b981",

  // Misc inline styles.
  rgbaBlack38: "rgba(0,0,0,0.38)",

  // WebView local HTML theme.
  courseContentBg: "#f5f3ff",
  courseContentHeading: "#312e81",
  courseContentMeta: "#4f46e5",
  courseContentCardBorder: "#c7d2fe",
  courseContentCardBg: "#ffffff",
  courseContentCardShadow: "rgba(79,70,229,0.08)",

  // UI chrome
  borderLight: "#e5e5e5",
};

export const sizes = {
  tabBarHeight: 58,
  tabBarLabelFontSize: 12,
  tabBarLabelFontWeight: "600" as const,
  tabBarPaddingTop: 6,

  /** Accent bar above screen titles (PageHeader) */
  pageHeaderAccentHeight: 4,
  pageHeaderAccentWidth: 48,

  /** Wider accent on auth screens */
  authAccentWidth: 56,
  authAccentHeight: 6,

  hitSlop: 10,

  /** Activity on primary buttons */
  primaryButtonSpinner: "small" as const,
  primaryButtonHeight: 48,
  primaryButtonRadius: 16,
};

