export const COURSE_VISUAL = {
  default: {
    heroBg: "#EEF2FF",
    tag: "Learning",
    icons: [
      { name: "school-outline", color: "#4f46e5" },
      { name: "book-outline", color: "#6366f1" },
      { name: "trophy-outline", color: "#8b5cf6" },
    ],
  },
  ios: {
    heroBg: "#EFF6FF",
    tag: "Apple · Mobile",
    icons: [
      { name: "logo-apple", color: "#111827" },
      { name: "phone-portrait-outline", color: "#2563eb" },
      { name: "tablet-portrait-outline", color: "#7c3aed" },
    ],
  },
  android: {
    heroBg: "#ECFDF5",
    tag: "Android · Devices",
    icons: [
      { name: "logo-android", color: "#16a34a" },
      { name: "phone-portrait-outline", color: "#059669" },
      { name: "hardware-chip-outline", color: "#0d9488" },
    ],
  },
  desktop: {
    heroBg: "#F5F3FF",
    tag: "Desktop · Work",
    icons: [
      { name: "laptop-outline", color: "#4f46e5" },
      { name: "desktop-outline", color: "#6366f1" },
      { name: "keypad-outline", color: "#8b5cf6" },
    ],
  },
  watch: {
    heroBg: "#FFF7ED",
    tag: "Wearables",
    icons: [
      { name: "watch-outline", color: "#ea580c" },
      { name: "fitness-outline", color: "#f97316" },
      { name: "pulse-outline", color: "#fb923c" },
    ],
  },
  media: {
    heroBg: "#FEF2F2",
    tag: "Media",
    icons: [
      { name: "tv-outline", color: "#dc2626" },
      { name: "videocam-outline", color: "#e11d48" },
      { name: "play-circle-outline", color: "#f43f5e" },
    ],
  },
  pools: [
    {
      heroBg: "#EEF2FF",
      tag: "Tech skills",
      icons: [
        { name: "hardware-chip-outline", color: "#4f46e5" },
        { name: "cloud-outline", color: "#6366f1" },
        { name: "wifi-outline", color: "#8b5cf6" },
      ],
    },
    {
      heroBg: "#ECFEFF",
      tag: "Build & ship",
      icons: [
        { name: "cube-outline", color: "#0891b2" },
        { name: "rocket-outline", color: "#0ea5e9" },
        { name: "flash-outline", color: "#38bdf8" },
      ],
    },
    {
      heroBg: "#F0FDF4",
      tag: "Product",
      icons: [
        { name: "layers-outline", color: "#15803d" },
        { name: "color-palette-outline", color: "#16a34a" },
        { name: "brush-outline", color: "#22c55e" },
      ],
    },
  ],
} as const;

