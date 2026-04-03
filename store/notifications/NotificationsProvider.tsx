import * as Notifications from "expo-notifications";
import type { PropsWithChildren } from "react";
import { useEffect } from "react";

import { APP_RULES } from "../../constants/app";
import { STRINGS } from "../../constants/strings";
import { STORAGE_KEYS } from "../../constants/storageKeys";
import { MS } from "../../constants/time";
import { useBookmarks } from "../bookmarks/BookmarksContext";
import { usePreferences } from "../preferences/PreferencesContext";
import { getJson, setJson } from "../../services/storage/async";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export function NotificationsProvider({ children }: PropsWithChildren) {
  const { count } = useBookmarks();
  const { preferences } = usePreferences();

  useEffect(() => {
    // Only request if at least one notification category is enabled.
    if (
      preferences.notificationsEnabled.bookmarksMilestone ||
      preferences.notificationsEnabled.inactivity24h
    ) {
      void Notifications.requestPermissionsAsync();
    }
  }, [preferences.notificationsEnabled.bookmarksMilestone, preferences.notificationsEnabled.inactivity24h]);

  useEffect(() => {
    if (!preferences.notificationsEnabled.bookmarksMilestone) return;
    if (count === APP_RULES.bookmarksMilestoneCount) {
      void Notifications.scheduleNotificationAsync({
        content: {
          title: STRINGS.notifications.bookmarksMilestoneTitle,
          body: STRINGS.notifications.bookmarksMilestoneBody(APP_RULES.bookmarksMilestoneCount),
        },
        trigger: null,
      });
    }
  }, [count, preferences.notificationsEnabled.bookmarksMilestone]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const lastSeen = await getJson<number>(STORAGE_KEYS.activityLastSeenMs);
      const now = Date.now();
      if (cancelled) return;

      await setJson(STORAGE_KEYS.activityLastSeenMs, now);

      // If lastSeen exists and user is returning after 24h+, send a local notification.
      if (
        preferences.notificationsEnabled.inactivity24h &&
        typeof lastSeen === "number" &&
        now - lastSeen >= MS.perDay
      ) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: STRINGS.notifications.inactivityTitle,
            body: STRINGS.notifications.inactivityBody,
          },
          trigger: null,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [preferences.notificationsEnabled.inactivity24h]);

  return children;
}

