import { useCallback, useMemo } from "react";
import { Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";

import { BookmarkListItem } from "../components/bookmark/BookmarkListItem";
import { PageHeader } from "../components/ui/PageHeader";
import { Screen } from "../components/ui/Screen";
import { useBookmarks } from "../store/bookmarks/BookmarksContext";
import { useCourses } from "../store/courses/CoursesContext";
import { STRINGS } from "../constants/strings";

export function BookmarksScreen() {
  const { bookmarkedIds, toggleBookmark } = useBookmarks();
  const { items } = useCourses();

  const bookmarked = useMemo(() => {
    return items.filter((c) => bookmarkedIds.has(c.id));
  }, [bookmarkedIds, items]);

  const renderItem = useCallback(
    ({ item }: { item: (typeof bookmarked)[number] }) => (
      <BookmarkListItem course={item} onRemove={(id) => void toggleBookmark(id)} />
    ),
    [toggleBookmark]
  );

  return (
    <Screen variant="muted">
      <PageHeader title={STRINGS.bookmarks.title} subtitle={STRINGS.bookmarks.subtitle} />

      <FlashList
        data={bookmarked}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}
        renderItem={renderItem}
        ListEmptyComponent={
          <View className="items-center px-5 pt-16">
            <Text className="text-center text-base font-medium text-neutral-500">
              {STRINGS.bookmarks.empty}
            </Text>
          </View>
        }
      />
    </Screen>
  );
}
