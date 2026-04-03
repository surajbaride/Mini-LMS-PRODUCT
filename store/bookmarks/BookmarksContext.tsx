import type { PropsWithChildren } from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { STORAGE_KEYS } from "../../constants/storageKeys";
import { getJson, setJson } from "../../services/storage/async";

type BookmarksContextValue = {
  bookmarkedIds: Set<string>;
  isBookmarked: (id: string) => boolean;
  toggleBookmark: (id: string) => Promise<void>;
  count: number;
};

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

export function BookmarksProvider({ children }: PropsWithChildren) {
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cached = await getJson<string[]>(STORAGE_KEYS.bookmarksCourseIds);
      if (cancelled) return;
      setBookmarkedIds(new Set(cached ?? []));
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<BookmarksContextValue>(() => {
    async function persist(next: Set<string>) {
      await setJson(STORAGE_KEYS.bookmarksCourseIds, Array.from(next));
    }

    return {
      bookmarkedIds,
      count: bookmarkedIds.size,
      isBookmarked: (id) => bookmarkedIds.has(id),
      toggleBookmark: async (id) => {
        setBookmarkedIds((prev) => {
          const next = new Set(prev);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          void persist(next);
          return next;
        });
      },
    };
  }, [bookmarkedIds]);

  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
}

export function useBookmarks() {
  const ctx = useContext(BookmarksContext);
  if (!ctx) throw new Error("useBookmarks must be used within BookmarksProvider");
  return ctx;
}

