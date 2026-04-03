/**
 * All HTTP calls use this base URL only. No auth credentials live here.
 *
 * Override without editing code: set `EXPO_PUBLIC_API_BASE_URL` in `.env`
 * (e.g. `https://api.freeapi.app/api/v1`). Must match your FreeAPI deployment.
 */
function normalizeBaseUrl(url: string) {
  return url.trim().replace(/\/+$/, "");
}

const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL;
const defaultFreeApi = "https://api.freeapi.app/api/v1";

export const API_BASE_URL =
  typeof fromEnv === "string" && fromEnv.trim().length > 0 ? normalizeBaseUrl(fromEnv) : defaultFreeApi;

const sentryDsn = process.env.EXPO_PUBLIC_SENTRY_DSN;
export const SENTRY_DSN =
  typeof sentryDsn === "string" && sentryDsn.trim().length > 0 ? sentryDsn.trim() : undefined;

/**
 * Demo/bonus only: embedding keys in the client is unsafe for production.
 * Prefer a backend proxy and keep secrets server-side.
 */
const openAiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
export const OPENAI_API_KEY =
  typeof openAiKey === "string" && openAiKey.trim().length > 0 ? openAiKey.trim() : undefined;
