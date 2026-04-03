import { Link } from "expo-router";
import { memo } from "react";
import { Pressable, Text, View } from "react-native";

import { STRINGS } from "../../constants/strings";
import type { Course } from "../../store/courses/CoursesContext";

type Props = {
  course: Course;
  onRemove: (courseId: string) => void;
};

function BookmarkListItemInner({ course, onRemove }: Props) {
  return (
    <View className="mx-5 mb-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <Text className="text-base font-bold text-neutral-900" numberOfLines={1}>
        {course.title}
      </Text>
      <Text className="mt-1 text-sm font-medium text-brand-700" numberOfLines={1}>
        {course.instructorName}
      </Text>
      <View className="mt-4 flex-row gap-3">
        <Link href={`/course/${course.id}`} asChild>
          <Pressable className="h-11 flex-1 items-center justify-center rounded-2xl bg-brand-600">
            <Text className="font-semibold text-white">{STRINGS.courseCard.details}</Text>
          </Pressable>
        </Link>
        <Pressable
          onPress={() => onRemove(course.id)}
          className="h-11 flex-1 items-center justify-center rounded-2xl border-2 border-neutral-200 bg-white"
        >
          <Text className="font-semibold text-neutral-700">{STRINGS.bookmarks.remove}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export const BookmarkListItem = memo(BookmarkListItemInner);
