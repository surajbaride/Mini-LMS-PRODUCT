import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { memo, useMemo } from "react";
import { Pressable, Text, View } from "react-native";

import { STRINGS } from "../../constants/strings";
import { colors } from "../../constants/theme";
import type { Course } from "../../store/courses/CoursesContext";
import { getCourseVisual } from "../../utils/courseVisual";
import { CourseThumbnail } from "./CourseThumbnail";

type Props = {
  course: Course;
  bookmarked: boolean;
  enrolled: boolean;
  onToggleBookmark: (courseId: string) => void;
  onEnroll: (courseId: string) => void;
};

function CourseCardInner({ course, bookmarked, enrolled, onToggleBookmark, onEnroll }: Props) {
  const visual = useMemo(() => getCourseVisual(course), [course]);

  return (
    <View className="mx-5 mb-5 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-md">
      <View className="relative h-48 w-full">
        <CourseThumbnail course={course} height={192} />

        <View className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 shadow-sm">
          <Text className="text-xs font-bold text-neutral-800">{visual.tag}</Text>
        </View>

        <View
          className="absolute bottom-0 left-0 right-0 flex-row items-center justify-center gap-4 py-3"
          style={{ backgroundColor: colors.rgbaBlack38 }}
        >
          {visual.icons.map((ic, i) => (
            <View
              key={`${course.id}-ic-${i}`}
              className="h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm"
              style={{ opacity: 0.96 }}
            >
              <Ionicons name={ic.name} size={22} color={ic.color} />
            </View>
          ))}
        </View>
      </View>

      <View className="p-4">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1 pr-2">
            <Text numberOfLines={2} className="text-lg font-bold text-neutral-900">
              {course.title}
            </Text>
            <View className="mt-2 flex-row items-center gap-1.5">
              <Ionicons name="person-circle-outline" size={18} color={colors.brand600} />
              <Text className="text-sm font-semibold text-brand-700">{course.instructorName}</Text>
            </View>
          </View>

          <Pressable
            onPress={() => onToggleBookmark(course.id)}
            className={`h-11 w-11 items-center justify-center rounded-2xl shadow-sm ${
              bookmarked ? "bg-brand-700" : "bg-brand-50"
            }`}
            accessibilityLabel={bookmarked ? STRINGS.courseCard.bookmark.removeAria : STRINGS.courseCard.bookmark.saveAria}
          >
            <Ionicons
              name={bookmarked ? "bookmark" : "bookmark-outline"}
              size={22}
              color={bookmarked ? colors.white : colors.brand600}
            />
          </Pressable>
        </View>

        <Text numberOfLines={3} className="mt-3 text-sm leading-6 text-neutral-600">
          {course.description}
        </Text>

        <View className="mt-5 flex-row gap-3">
          <Pressable
            onPress={() => onEnroll(course.id)}
            disabled={enrolled}
            className={`h-12 flex-1 flex-row items-center justify-center gap-2 rounded-2xl shadow-sm ${
              enrolled ? "bg-emerald-600" : "bg-brand-600"
            }`}
          >
            <Ionicons
              name={enrolled ? "checkmark-circle-outline" : "school-outline"}
              size={20}
              color={colors.white}
            />
            <Text className="font-semibold text-white">{enrolled ? STRINGS.courseCard.enrolled : STRINGS.courseCard.enroll}</Text>
          </Pressable>
          <Link href={`/course/${course.id}`} asChild>
            <Pressable className="h-12 flex-1 flex-row items-center justify-center gap-2 rounded-2xl border-2 border-brand-200 bg-white">
              <Ionicons name="arrow-forward-circle-outline" size={20} color={colors.brand600} />
              <Text className="font-semibold text-brand-700">{STRINGS.courseCard.details}</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </View>
  );
}

export const CourseCard = memo(CourseCardInner);
