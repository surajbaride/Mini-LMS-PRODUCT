import { router, useSegments } from "expo-router";
import type { PropsWithChildren } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { getAxiosErrorMessage, messageFromApiEnvelope } from "../../services/api/errors";
import { isApiSuccess, type ApiEnvelope } from "../../services/api/types";
import { getCurrentUser, login as apiLogin, register as apiRegister } from "../../services/api/users";
import { clearTokens, setTokens } from "../../services/storage/secure";
import { STRINGS } from "../../constants/strings";
import { STORAGE_KEYS } from "../../constants/storageKeys";
import { getJson, remove, setJson } from "../../services/storage/async";

export type AuthUser = {
  id: string;
  email?: string;
  username?: string;
  avatarUrl?: string;
};

type AuthStatus = "booting" | "authenticated" | "unauthenticated";

type AuthContextValue = {
  status: AuthStatus;
  user: AuthUser | null;
  login: (args: { emailOrUsername: string; password: string }) => Promise<void>;
  register: (args: { email: string; username: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function mapUser(u: { _id: string; email?: string; username?: string; avatar?: { url?: string } }): AuthUser {
  const out: AuthUser = { id: u._id };
  if (typeof u.email === "string") out.email = u.email;
  if (typeof u.username === "string") out.username = u.username;
  if (typeof u.avatar?.url === "string") out.avatarUrl = u.avatar.url;
  return out;
}

function extractTokens(payload: unknown) {
  const p = payload as Record<string, unknown>;
  const access = p.accessToken ?? p.access_token ?? p.token;
  const refresh = p.refreshToken ?? p.refresh_token;
  return {
    accessToken: typeof access === "string" ? access : null,
    refreshToken: typeof refresh === "string" ? refresh : null,
  };
}

async function persistAuthFromEnvelope(env: ApiEnvelope<unknown>) {
  if (!isApiSuccess(env)) throw new Error(env.message ?? STRINGS.auth.errors.authenticationFailed);
  const tokens = extractTokens(env.data);
  if (!tokens.accessToken) throw new Error(STRINGS.auth.errors.missingAccessToken);
  const args: { accessToken: string; refreshToken?: string | null } = { accessToken: tokens.accessToken };
  if (tokens.refreshToken !== null) args.refreshToken = tokens.refreshToken;
  await setTokens(args);
}

function userFromAuthEnvelope(env: ApiEnvelope<unknown>): AuthUser | null {
  if (!isApiSuccess(env)) return null;
  const d = env.data as { user?: { _id?: string } };
  if (d?.user?._id) {
    return mapUser(d.user as { _id: string; email?: string; username?: string; avatar?: { url?: string } });
  }
  return null;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const segments = useSegments();
  const [status, setStatus] = useState<AuthStatus>("booting");
  const [user, setUser] = useState<AuthUser | null>(null);

  const isInAuthGroup = segments[0] === "(auth)";

  const refreshProfile = useCallback(async () => {
    const env = await getCurrentUser();
    if (!isApiSuccess(env)) throw new Error(env.message ?? STRINGS.auth.errors.loadProfileFailed);
    const next = mapUser(env.data);
    setUser(next);
    await setJson(STORAGE_KEYS.authUser, next);
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const cached = await getJson<AuthUser>(STORAGE_KEYS.authUser);
      if (cancelled) return;
      if (cached) setUser(cached);

      try {
        const env = await getCurrentUser();
        if (isApiSuccess(env)) {
          const next = mapUser(env.data);
          setUser(next);
          await setJson(STORAGE_KEYS.authUser, next);
          setStatus("authenticated");
        } else {
          setStatus("unauthenticated");
        }
      } catch {
        setStatus(cached ? "authenticated" : "unauthenticated");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (status === "booting") return;
    if (status === "unauthenticated" && !isInAuthGroup) {
      router.replace("/(auth)/login");
      return;
    }
    if (status === "authenticated" && isInAuthGroup) {
      router.replace("/(tabs)/catalog");
    }
  }, [status, isInAuthGroup]);

  const login = useCallback(
    async ({ emailOrUsername, password }: { emailOrUsername: string; password: string }) => {
      let env: ApiEnvelope<unknown>;
      try {
        env = (await apiLogin(
          emailOrUsername.includes("@")
            ? { email: emailOrUsername, password }
            : { username: emailOrUsername, password }
        )) as ApiEnvelope<unknown>;
      } catch (e) {
        throw new Error(getAxiosErrorMessage(e));
      }
      if (!isApiSuccess(env)) {
        throw new Error(messageFromApiEnvelope(env));
      }
      await persistAuthFromEnvelope(env);

      const fromPayload = userFromAuthEnvelope(env);
      if (fromPayload) {
        setUser(fromPayload);
        await setJson(STORAGE_KEYS.authUser, fromPayload);
      } else {
        await refreshProfile();
      }
      setStatus("authenticated");
    },
    [refreshProfile]
  );

  const register = useCallback(async ({ email, username, password }: { email: string; username: string; password: string }) => {
    let regEnv: ApiEnvelope<unknown>;
    try {
      regEnv = (await apiRegister({ email, username, password })) as ApiEnvelope<unknown>;
    } catch (e) {
      throw new Error(getAxiosErrorMessage(e));
    }
    if (!isApiSuccess(regEnv)) {
      throw new Error(messageFromApiEnvelope(regEnv));
    }

    router.replace({
      pathname: "/(auth)/login",
      params: { email: email.trim(), registered: "1" },
    });
  }, []);

  const logout = useCallback(async () => {
    setStatus("unauthenticated");
    setUser(null);
    await clearTokens();
    await remove(STORAGE_KEYS.authUser);
    router.replace("/(auth)/login");
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      login,
      register,
      logout,
      refreshProfile,
    }),
    [status, user, login, register, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
