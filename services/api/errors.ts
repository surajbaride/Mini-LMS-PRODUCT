import axios from "axios";

import { STRINGS } from "../../constants/strings";
import { isApiSuccess, type ApiEnvelope } from "./types";

/** FreeAPI sends `errors` like `[{ "email": "Email is invalid" }]`. */
export function formatFreeApiErrors(errors: unknown): string | null {
  if (!Array.isArray(errors) || errors.length === 0) return null;
  const parts: string[] = [];
  for (const item of errors) {
    if (item !== null && typeof item === "object" && !Array.isArray(item)) {
      for (const v of Object.values(item)) {
        if (typeof v === "string") parts.push(v);
      }
    }
  }
  return parts.length > 0 ? parts.join(" · ") : null;
}

export function messageFromApiEnvelope<T>(env: ApiEnvelope<T>): string {
  if (isApiSuccess(env)) return "";
  const fromFields = formatFreeApiErrors(env.errors);
  if (fromFields) return fromFields;
  if (typeof env.message === "string" && env.message.length > 0) return env.message;
  return STRINGS.api.requestFailed;
}

export function getAxiosErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const d = err.response?.data;
    if (d && typeof d === "object" && "success" in d) {
      return messageFromApiEnvelope(d as ApiEnvelope<unknown>);
    }
    if (d && typeof d === "object" && "message" in d && typeof (d as { message: unknown }).message === "string") {
      return (d as { message: string }).message;
    }
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return STRINGS.api.somethingWentWrong;
}
