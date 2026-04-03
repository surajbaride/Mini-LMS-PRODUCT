import axios, { type AxiosError, type AxiosInstance } from "axios";

import { API_BASE_URL } from "../../constants/env";
import { getAccessToken, getRefreshToken, setTokens } from "../storage/secure";
import type { ApiEnvelope } from "./types";

const REQUEST_TIMEOUT_MS = 15_000;
const RETRY_MAX = 2;

type PendingRefresh = {
  promise: Promise<string | null> | null;
};

const pendingRefresh: PendingRefresh = { promise: null };

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function isNetworkishError(error: AxiosError) {
  return (
    error.code === "ECONNABORTED" ||
    error.message.toLowerCase().includes("network") ||
    !error.response
  );
}

async function refreshAccessToken(client: AxiosInstance): Promise<string | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;

  // De-dupe concurrent refreshes.
  if (pendingRefresh.promise) return pendingRefresh.promise;

  pendingRefresh.promise = (async () => {
    try {
      const res = await client.post<ApiEnvelope<unknown>>("/users/refresh-token", {
        refreshToken,
      });

      const data = res.data;
      if (!("success" in data) || data.success !== true) return null;

      // FreeAPI returns envelope; token fields may vary by endpoint.
      const payload = data.data as Record<string, unknown>;
      const access = payload.accessToken ?? payload.access_token ?? payload.token;
      const nextRefresh = payload.refreshToken ?? payload.refresh_token;

      if (typeof access !== "string") return null;

      const tokenArgs: { accessToken: string; refreshToken?: string | null } = {
        accessToken: access,
      };
      if (typeof nextRefresh === "string") tokenArgs.refreshToken = nextRefresh;

      await setTokens(tokenArgs);

      return access;
    } finally {
      pendingRefresh.promise = null;
    }
  })();

  return pendingRefresh.promise;
}

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    accept: "application/json",
  },
});

http.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (r) => r,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error;

    const original = error.config;
    if (!original) throw error;

    // Retry transient errors.
    const retryCount = (original as any).__retryCount as number | undefined;
    const nextCount = (retryCount ?? 0) + 1;
    (original as any).__retryCount = nextCount;

    if (isNetworkishError(error) && nextCount <= RETRY_MAX) {
      await sleep(250 * nextCount);
      return http(original);
    }

    // Refresh on 401 once.
    const status = error.response?.status;
    const alreadyRetried = (original as any).__didRefresh as boolean | undefined;
    if (status === 401 && !alreadyRetried) {
      (original as any).__didRefresh = true;
      const nextToken = await refreshAccessToken(http);
      if (nextToken) {
        original.headers = original.headers ?? {};
        (original.headers as any).Authorization = `Bearer ${nextToken}`;
        return http(original);
      }
    }

    throw error;
  }
);

