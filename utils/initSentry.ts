import * as Sentry from "@sentry/react-native";
import type { ComponentType } from "react";

import { SENTRY_DSN } from "../constants/env";

let initialized = false;

export function initSentry() {
  if (initialized || !SENTRY_DSN) return;
  initialized = true;
  Sentry.init({
    dsn: SENTRY_DSN,
    sendDefaultPii: false,
    tracesSampleRate: __DEV__ ? 1.0 : 0.2,
  });
}

/** Sentry.wrap narrows props; root layout is always a zero-prop component. */
export function wrapRoot(Component: ComponentType<Record<string, unknown>>): ComponentType<Record<string, unknown>> {
  if (!SENTRY_DSN) return Component;
  initSentry();
  return Sentry.wrap(Component) as ComponentType<Record<string, unknown>>;
}
