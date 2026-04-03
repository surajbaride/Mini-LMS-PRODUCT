import * as ImagePicker from "expo-image-picker";
import { useMemo, useState } from "react";
import { Image, Pressable, ScrollView, Switch, Text, View } from "react-native";

import { StatBox } from "../components/profile/StatBox";
import { PageHeader } from "../components/ui/PageHeader";
import { Screen } from "../components/ui/Screen";
import { useAuth } from "../store/auth/AuthContext";
import { useBookmarks } from "../store/bookmarks/BookmarksContext";
import { useCourses } from "../store/courses/CoursesContext";
import { useEnrollments } from "../store/enrollments/EnrollmentsContext";
import { useCourseProgress } from "../store/progress/CourseProgressContext";
import { estimateCourseLessons } from "../utils/courseProgress";
import { STRINGS } from "../constants/strings";
import { sizes } from "../constants/theme";
import { usePreferences } from "../store/preferences/PreferencesContext";

export function ProfileScreen() {
  const { user, logout, refreshProfile } = useAuth();
  const { count: bookmarksCount } = useBookmarks();
  const { items } = useCourses();
  const { count: enrolledCourses, enrolledIds } = useEnrollments();
  const { getProgress } = useCourseProgress();
  const { preferences, setNotificationsEnabled } = usePreferences();
  const [localAvatar, setLocalAvatar] = useState<string | null>(null);

  const { progressPct, completedLessons, totalLessons } = useMemo(() => {
    let completed = 0;
    let total = 0;

    for (const course of items) {
      if (!enrolledIds.has(course.id)) continue;
      const expectedLessons = estimateCourseLessons(course);
      const progress = getProgress(course.id);
      const safeTotal = progress.totalLessons > 0 ? progress.totalLessons : expectedLessons;
      total += safeTotal;
      completed += Math.min(progress.completedLessons, safeTotal);
    }

    const pct = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0;
    return { progressPct: pct, completedLessons: completed, totalLessons: total };
  }, [enrolledIds, getProgress, items]);

  async function pickImage() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (result.canceled) return;
    setLocalAvatar(result.assets[0]?.uri ?? null);
  }

  const avatarUri = localAvatar ?? user?.avatarUrl;

  return (
    <Screen variant="muted">
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: sizes.tabBarHeight + 28 }}
      >
        <PageHeader title={STRINGS.profile.title} subtitle={STRINGS.profile.subtitle} />

        <View className="mt-6 px-5">
        <View className="flex-row items-center gap-4 rounded-3xl border border-brand-100 bg-white p-5 shadow-sm">
          <View className="h-20 w-20 overflow-hidden rounded-2xl border-2 border-brand-100 bg-brand-50">
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} className="h-20 w-20" resizeMode="cover" />
            ) : (
              <View className="h-20 w-20 items-center justify-center">
                <Text className="text-2xl font-bold text-brand-600">
                  {(user?.username ?? "?").slice(0, 1).toUpperCase()}
                </Text>
              </View>
            )}
          </View>
          <View className="flex-1">
            <Text className="text-lg font-bold text-neutral-900" numberOfLines={1}>
              {user?.username ?? STRINGS.profile.usernameFallback}
            </Text>
            <Text className="mt-1 text-sm text-neutral-600" numberOfLines={1}>
              {user?.email ?? STRINGS.profile.emailFallback}
            </Text>
          </View>
          <Pressable
            onPress={() => void pickImage()}
            className="rounded-2xl bg-brand-600 px-4 py-2.5"
          >
            <Text className="text-sm font-bold text-white">{STRINGS.profile.photoButton}</Text>
          </Pressable>
        </View>

        <View className="mt-5 flex-row gap-3">
          <StatBox label={STRINGS.profile.statEnrolled} value={enrolledCourses} />
          <StatBox label={STRINGS.profile.statBookmarks} value={bookmarksCount} />
        </View>

        <View className="mt-4 rounded-3xl border border-brand-100 bg-white p-5 shadow-sm">
          <Text className="text-xs font-bold uppercase tracking-wide text-brand-700">
            {STRINGS.profile.progressTitle}
          </Text>
          <Text className="mt-2 text-3xl font-bold text-neutral-900">{progressPct}%</Text>
          <Text className="mt-1 text-sm text-neutral-600">
            {completedLessons}/{totalLessons} {STRINGS.profile.lessonsCompletedLabel}
          </Text>
          <View className="mt-4 h-3 w-full overflow-hidden rounded-full bg-brand-50">
            <View className="h-3 rounded-full bg-brand-600" style={{ width: `${progressPct}%` }} />
          </View>
        </View>

        <View className="mt-4 rounded-3xl border border-brand-100 bg-white p-5 shadow-sm">
          <Text className="text-xs font-bold uppercase tracking-wide text-brand-700">
            {STRINGS.profile.preferencesTitle}
          </Text>

          <View className="mt-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-semibold text-neutral-800">
                {STRINGS.profile.notifications.bookmarks}
              </Text>
              <Switch
                value={preferences.notificationsEnabled.bookmarksMilestone}
                onValueChange={(v) =>
                  void setNotificationsEnabled({
                    ...preferences.notificationsEnabled,
                    bookmarksMilestone: v,
                  })
                }
              />
            </View>

            <View className="mt-4 flex-row items-center justify-between">
              <Text className="text-sm font-semibold text-neutral-800">
                {STRINGS.profile.notifications.inactivity}
              </Text>
              <Switch
                value={preferences.notificationsEnabled.inactivity24h}
                onValueChange={(v) =>
                  void setNotificationsEnabled({
                    ...preferences.notificationsEnabled,
                    inactivity24h: v,
                  })
                }
              />
            </View>
          </View>
        </View>

        <View className="mt-8 flex-row gap-3">
          <Pressable
            onPress={() => void refreshProfile()}
            className="h-12 flex-1 items-center justify-center rounded-2xl bg-brand-600 shadow-sm"
          >
            <Text className="font-bold text-white">{STRINGS.profile.refreshProfile}</Text>
          </Pressable>
          <Pressable
            onPress={() => void logout()}
            className="h-12 flex-1 items-center justify-center rounded-2xl border-2 border-neutral-200 bg-white"
          >
            <Text className="font-bold text-neutral-700">{STRINGS.profile.logout}</Text>
          </Pressable>
        </View>
      </View>
      </ScrollView>
    </Screen>
  );
}
