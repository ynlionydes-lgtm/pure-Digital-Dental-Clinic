// instrumentation-client.ts — Sentry client-side init for Turbopack compat
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE || 0.1),
  replaysSessionSampleRate: Number(
    process.env.SENTRY_REPLAYS_SESSION_SAMPLE_RATE || 0
  ),
  replaysOnErrorSampleRate: Number(
    process.env.SENTRY_REPLAYS_ERROR_SAMPLE_RATE || 0
  ),
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
