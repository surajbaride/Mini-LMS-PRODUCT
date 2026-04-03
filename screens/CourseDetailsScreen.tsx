import { Link, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { CourseThumbnail } from "../components/course/CourseThumbnail";
import { Screen } from "../components/ui/Screen";
import { OPENAI_API_KEY } from "../constants/env";
import { STRINGS } from "../constants/strings";
import { fetchCourseStudyTip } from "../services/ai/openaiStudyTip";
import { useBookmarks } from "../store/bookmarks/BookmarksContext";
import { useCourses } from "../store/courses/CoursesContext";
import { useEnrollments } from "../store/enrollments/EnrollmentsContext";
import { useCourseProgress } from "../store/progress/CourseProgressContext";
import { estimateCourseLessons } from "../utils/courseProgress";

export function CourseDetailsScreen() {
  const { courseId } = useLocalSearchParams<{ courseId: string }>();
  const [aiTip, setAiTip] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const { getById } = useCourses();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { isEnrolled, enroll } = useEnrollments();
  const { initializeCourse, getProgress } = useCourseProgress();

  const course = useMemo(() => (courseId ? getById(courseId) : null), [courseId, getById]);
  const bookmarked = course ? isBookmarked(course.id) : false;
  const enrolled = course ? isEnrolled(course.id) : false;
  const totalLessons = course ? estimateCourseLessons(course) : 0;
  const progress = course ? getProgress(course.id) : { completedLessons: 0, totalLessons: 0 };
  const progressPct =
    course && totalLessons > 0 ? Math.round((progress.completedLessons / totalLessons) * 100) : 0;

  if (!course) {
    return (
      <Screen variant="muted">
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-base font-medium text-neutral-600">{STRINGS.courseDetails.notFoundTitle}</Text>
          <Link href="/(tabs)/catalog" className="mt-4 font-bold text-brand-700">
            {STRINGS.courseDetails.backToCatalog}
          </Link>
        </View>
      </Screen>
    );
  }

  return (
    <Screen variant="muted">
      <View className="px-5">
        <Link href="/(tabs)/catalog" className="text-base font-bold text-brand-700">
          {STRINGS.courseDetails.backToCourses}
        </Link>

        <View className="mt-5 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-md">
          <CourseThumbnail course={course} height={208} showPlaceholderLabel />
          <View className="p-5">
            <Text className="text-2xl font-bold text-neutral-900">{course.title}</Text>
            <Text className="mt-2 text-base font-semibold text-brand-700">{course.instructorName}</Text>
            <Text className="mt-4 text-base leading-7 text-neutral-600">{course.description}</Text>

            <View className="mt-6 flex-row gap-3">
              <Pressable
                onPress={() => {
                  void enroll(course.id);
                  void initializeCourse(course.id, totalLessons);
                }}
                disabled={enrolled}
                className={`h-12 flex-1 items-center justify-center rounded-2xl shadow-sm ${
                  enrolled ? "bg-emerald-600" : "bg-brand-600"
                }`}
              >
                <Text className="font-bold text-white">
                  {enrolled ? STRINGS.courseDetails.enrolled : STRINGS.courseDetails.enroll}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => void toggleBookmark(course.id)}
                className={`h-12 flex-1 items-center justify-center rounded-2xl border-2 ${
                  bookmarked ? "border-brand-600 bg-brand-50" : "border-brand-200 bg-white"
                }`}
              >
                <Text className="font-bold text-brand-800">
                  {bookmarked ? STRINGS.courseDetails.saved : STRINGS.courseDetails.bookmark}
                </Text>
              </Pressable>
            </View>

            <Link href={`/course/${course.id}/content`} asChild>
              <Pressable className="mt-4 h-12 items-center justify-center rounded-2xl border-2 border-brand-200 bg-white">
                <Text className="font-bold text-brand-700">{STRINGS.courseDetails.openContentButton}</Text>
              </Pressable>
            </Link>

            <View className="mt-4 rounded-2xl border border-brand-100 bg-brand-50 p-4">
              <Text className="text-xs font-semibold uppercase tracking-wide text-brand-700">
                {STRINGS.courseDetails.progressCardTitle}
              </Text>
              <Text className="mt-1 text-base font-bold text-neutral-900">
                {progress.completedLessons}/{totalLessons} {STRINGS.courseDetails.lessonsLabel} ({progressPct}%)
              </Text>
              <View className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white">
                <View className="h-2.5 rounded-full bg-brand-600" style={{ width: `${progressPct}%` }} />
              </View>
            </View>

            <View className="mt-4 rounded-2xl border border-neutral-200 bg-white p-4">
              <Text className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {STRINGS.courseDetails.aiStudyTipTitle}
              </Text>
              <Text className="mt-1 text-sm leading-5 text-neutral-600">
                {STRINGS.courseDetails.aiStudyTipSubtitle}
              </Text>
              {!OPENAI_API_KEY ? (
                <Text className="mt-3 text-sm text-neutral-500">{STRINGS.courseDetails.aiEmptyKey}</Text>
              ) : (
                <>
                  <Pressable
                    disabled={aiLoading}
                    onPress={() => {
                      setAiError(null);
                      setAiLoading(true);
                      void (async () => {
                        try {
                          const tip = await fetchCourseStudyTip(course.title, course.description);
                          setAiTip(tip);
                        } catch {
                          setAiError(STRINGS.courseDetails.aiError);
                        } finally {
                          setAiLoading(false);
                        }
                      })();
                    }}
                    className="mt-3 h-11 flex-row items-center justify-center gap-2 rounded-2xl bg-neutral-900"
                  >
                    {aiLoading ? <ActivityIndicator color="#fff" /> : null}
                    <Text className="font-semibold text-white">
                      {aiLoading ? STRINGS.courseDetails.aiLoading : STRINGS.courseDetails.aiGetTip}
                    </Text>
                  </Pressable>
                  {aiTip ? (
                    <Text className="mt-3 text-base leading-6 text-neutral-800">{aiTip}</Text>
                  ) : null}
                  {aiError ? <Text className="mt-2 text-sm font-medium text-red-600">{aiError}</Text> : null}
                </>
              )}
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
