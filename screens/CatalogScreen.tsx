import { Ionicons } from "@expo/vector-icons";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { NativeSyntheticEvent, NativeScrollEvent } from "react-native";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import { FlashList } from "@shopify/flash-list";

import { APP_RULES } from "../constants/app";
import { CourseCard } from "../components/course/CourseCard";
import { PageHeader } from "../components/ui/PageHeader";
import { Screen } from "../components/ui/Screen";
import { useBookmarks } from "../store/bookmarks/BookmarksContext";
import { useCourses } from "../store/courses/CoursesContext";
import { useEnrollments } from "../store/enrollments/EnrollmentsContext";
import { useCourseProgress } from "../store/progress/CourseProgressContext";
import { estimateCourseLessons } from "../utils/courseProgress";
import { STRINGS } from "../constants/strings";
import { colors, sizes } from "../constants/theme";

type EmptyProps = {
  itemsCount: number;
  filteredCount: number;
  query: string;
  status: "idle" | "loading" | "refreshing" | "error";
  errorMessage: string | null;
  onRetry: () => void;
};

const CatalogEmptyList = memo(function CatalogEmptyList({
  itemsCount,
  filteredCount,
  query,
  status,
  errorMessage,
  onRetry,
}: EmptyProps) {
  const q = query.trim();
  const loading = itemsCount === 0 && (status === "loading" || status === "refreshing");
  const failed = itemsCount === 0 && status === "error";

  const { title, subtitle, icon } = useMemo(() => {
    if (loading) {
      return {
        title: STRINGS.catalog.empty.loadingTitle,
        subtitle: STRINGS.catalog.empty.loadingSubtitle,
        icon: "hourglass-outline" as const,
      };
    }
    if (failed) {
      return {
        title: STRINGS.catalog.empty.errorTitle,
        subtitle: errorMessage ?? STRINGS.catalog.empty.errorFallbackSubtitle,
        icon: "cloud-offline-outline" as const,
      };
    }
    if (q.length > 0 && filteredCount === 0) {
      return {
        title: STRINGS.catalog.empty.noMatchesTitle,
        subtitle: STRINGS.catalog.empty.noMatchesSubtitle,
        icon: "search-outline" as const,
      };
    }
    return {
      title: STRINGS.catalog.empty.defaultTitle,
      subtitle: STRINGS.catalog.empty.defaultSubtitle,
      icon: "albums-outline" as const,
    };
  }, [loading, failed, q.length, filteredCount, errorMessage]);

  return (
    <View className="items-center px-6 pt-16">
      <Ionicons name={icon} size={48} color={colors.iconMuted} />
      <Text className="mt-4 text-center text-base font-semibold text-neutral-800">{title}</Text>
      <Text className="mt-2 max-w-sm text-center text-sm leading-5 text-neutral-500">{subtitle}</Text>
      {failed ? (
        <Pressable
          onPress={onRetry}
          className="mt-5 h-11 w-full items-center justify-center rounded-2xl border-2 border-brand-200 bg-white"
        >
          <Text className="font-bold text-brand-700">{STRINGS.catalog.retryButton}</Text>
        </Pressable>
      ) : null}
    </View>
  );
});

/** Rough row height for estimating whether the list fills the viewport (avoids onEndReached spam). */
const ESTIMATED_ROW_PX = 420;

export function CatalogScreen() {
  const { items, status, errorMessage, refresh, loadMore, hasMore } = useCourses();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { isEnrolled, enroll } = useEnrollments();
  const { initializeCourse } = useCourseProgress();
  const [query, setQuery] = useState("");
  const didBootstrap = useRef(false);
  const listViewportH = useRef(0);
  const scrollY = useRef(0);
  const lastLoadMoreAt = useRef(0);
  const fillWithoutScrollCount = useRef(0);

  useEffect(() => {
    if (didBootstrap.current) return;
    didBootstrap.current = true;
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (items.length <= APP_RULES.catalogPageSize) {
      fillWithoutScrollCount.current = 0;
    }
  }, [items.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((c) => {
      const brand = c.raw.brand?.toLowerCase() ?? "";
      const category = c.raw.category?.toLowerCase() ?? "";
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q) ||
        brand.includes(q) ||
        category.includes(q)
      );
    });
  }, [items, query]);

  const keyExtractor = useCallback((item: (typeof filtered)[number]) => item.id, []);

  const renderItem = useCallback(
    ({ item }: { item: (typeof filtered)[number]; index: number }) => (
      <CourseCard
        course={item}
        bookmarked={isBookmarked(item.id)}
        enrolled={isEnrolled(item.id)}
        onToggleBookmark={(id) => void toggleBookmark(id)}
        onEnroll={(id) => {
          void enroll(id);
          void initializeCourse(id, estimateCourseLessons(item));
        }}
      />
    ),
    [enroll, initializeCourse, isBookmarked, isEnrolled, toggleBookmark]
  );

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = e.nativeEvent.contentOffset.y;
  }, []);

  const onEndReached = useCallback(() => {
    if (status !== "idle" || !hasMore) return;
    const now = Date.now();
    if (now - lastLoadMoreAt.current < 480) return;

    const vh = listViewportH.current;
    const approxContent = filtered.length * ESTIMATED_ROW_PX;
    const nearTop = scrollY.current < 12;
    const likelyShortList = vh > 0 && approxContent < vh + 120 && nearTop;

    if (likelyShortList) {
      fillWithoutScrollCount.current += 1;
      if (fillWithoutScrollCount.current > 6) return;
    }

    lastLoadMoreAt.current = now;
    void loadMore();
  }, [filtered.length, hasMore, loadMore, status]);

  const emptyList = useMemo(
    () => (
      <CatalogEmptyList
        itemsCount={items.length}
        filteredCount={filtered.length}
        query={query}
        status={status}
        errorMessage={errorMessage}
        onRetry={refresh}
      />
    ),
    [errorMessage, filtered.length, items.length, query, refresh, status]
  );

  const countLabel = useMemo(() => {
    const q = query.trim();
    if (items.length === 0) {
      if (q.length > 0) return STRINGS.catalog.countFor(filtered.length, q);
      return "";
    }
    if (q.length > 0) {
      return `${STRINGS.catalog.countFor(filtered.length, q)} · ${STRINGS.catalog.paginationFiltered(filtered.length, items.length)}`;
    }
    return `${STRINGS.catalog.paginationLoaded(1, items.length)} · ${STRINGS.catalog.countLoaded(items.length)}`;
  }, [query, filtered.length, items.length]);

  const listFooter = useMemo(() => {
    if (status === "loading" && items.length > 0) {
      return (
        <View className="items-center py-6">
          <ActivityIndicator size="small" color={colors.brand600} />
          <Text className="mt-2 text-center text-xs font-medium text-neutral-500">
            {STRINGS.catalog.paginationLoadingMore}
          </Text>
        </View>
      );
    }
    if (!hasMore && items.length > 0 && status === "idle" && !query.trim()) {
      return (
        <Text className="pb-8 pt-2 text-center text-xs font-medium text-neutral-400">
          {STRINGS.catalog.endOfList}
        </Text>
      );
    }
    return null;
  }, [hasMore, items.length, query, status]);

  return (
    <Screen variant="muted">
      <View className="flex-1">
        <PageHeader title={STRINGS.catalog.header} subtitle={STRINGS.catalog.subtitle} />

        <View className="mt-4 px-5 pb-5">
          <View className="flex-row items-center rounded-2xl border-2 border-brand-200 bg-white px-4 shadow-sm">
            <Ionicons name="search" size={22} color={colors.brand500} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={STRINGS.catalog.searchPlaceholder}
              placeholderTextColor={colors.inputPlaceholder}
              className="ml-2 flex-1 py-3.5 text-base text-neutral-900"
              autoCorrect={false}
              autoCapitalize="none"
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery("")} hitSlop={sizes.hitSlop} className="p-1">
                <Ionicons name="close-circle" size={22} color={colors.iconMuted} />
              </Pressable>
            ) : null}
          </View>
          {countLabel.length > 0 ? (
            <Text className="mt-3 text-xs font-medium leading-4 text-neutral-500">{countLabel}</Text>
          ) : null}
          {status === "refreshing" && items.length > 0 ? (
            <View className="mt-2 flex-row items-center gap-2">
              <ActivityIndicator size="small" color={colors.brand600} />
              <Text className="text-xs font-medium text-neutral-500">{STRINGS.catalog.refreshingHint}</Text>
            </View>
          ) : null}

          {status === "error" && errorMessage && items.length > 0 ? (
            <View className="mt-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
              <Text className="text-sm font-medium text-red-700">{errorMessage}</Text>
              <Pressable
                onPress={() => void refresh()}
                className="mt-2 h-10 items-center justify-center rounded-xl bg-brand-600 px-4"
              >
                <Text className="font-bold text-white">{STRINGS.catalog.retryButton}</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        <View
          className="min-h-0 flex-1"
          onLayout={(e) => {
            listViewportH.current = e.nativeEvent.layout.height;
          }}
        >
          <FlashList
            data={filtered}
            extraData={query}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            contentContainerStyle={{ flexGrow: 1, paddingTop: 4, paddingBottom: 28 }}
            onEndReached={() => void loadMore()}
            onEndReachedThreshold={0.5}
            refreshing={status === "refreshing"}
            onRefresh={() => void refresh()}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={emptyList}
            ListFooterComponent={listFooter}
          />
        </View>
      </View>
    </Screen>
  );
}
