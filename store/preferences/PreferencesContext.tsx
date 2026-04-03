import type { PropsWithChildren } from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { getJson, setJson } from "../../services/storage/async";
import { STORAGE_KEYS } from "../../constants/storageKeys";

export type Preferences = {
  notificationsEnabled: {
    bookmarksMilestone: boolean;
    inactivity24h: boolean;
  };
};

type PreferencesContextValue = {
  preferences: Preferences;
  setNotificationsEnabled: (next: Preferences["notificationsEnabled"]) => Promise<void>;
};

const DEFAULT_PREFERENCES: Preferences = {
  notificationsEnabled: {
    bookmarksMilestone: true,
    inactivity24h: true,
  },
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: PropsWithChildren) {
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cached = await getJson<Preferences>(STORAGE_KEYS.preferences);
      if (cancelled) return;
      if (cached) setPreferences(cached);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<PreferencesContextValue>(() => {
    return {
      preferences,
      setNotificationsEnabled: async (next) => {
        const updated: Preferences = { ...preferences, notificationsEnabled: next };
        setPreferences(updated);
        await setJson(STORAGE_KEYS.preferences, updated);
      },
    };
  }, [preferences]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences must be used within PreferencesProvider");
  return ctx;
}

