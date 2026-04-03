import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

import type { Course } from "../store/courses/CoursesContext";
import { COURSE_VISUAL } from "../constants/courseVisualTheme";

export type CourseIconName = ComponentProps<typeof Ionicons>["name"];

export type CourseVisual = {
  /** Hero area behind image / placeholder */
  heroBg: string;
  /** Small label (e.g. Mobile · iOS style) */
  tag: string;
  /** 3 icons shown on the card */
  icons: readonly { name: CourseIconName; color: string }[];
};

function norm(s: string) {
  return s.toLowerCase();
}

function hashId(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function getCourseVisual(course: Course): CourseVisual {
  const text = norm(`${course.title} ${course.description}`);
  const brand = course.raw.brand ? norm(course.raw.brand) : "";
  const category = course.raw.category ? norm(course.raw.category) : "";

  if (text.includes("iphone") || text.includes("ios") || text.includes("ipad") || brand.includes("apple")) {
    return COURSE_VISUAL.ios;
  }

  if (text.includes("android") || text.includes("pixel") || category.includes("phone")) {
    return COURSE_VISUAL.android;
  }

  if (text.includes("laptop") || text.includes("macbook") || text.includes("windows") || text.includes("pc")) {
    return COURSE_VISUAL.desktop;
  }

  if (text.includes("watch") || text.includes("wear")) {
    return COURSE_VISUAL.watch;
  }

  if (text.includes("tv") || text.includes("stream") || text.includes("video")) {
    return COURSE_VISUAL.media;
  }
  return COURSE_VISUAL.pools[hashId(course.id) % COURSE_VISUAL.pools.length] ?? COURSE_VISUAL.default;
}
