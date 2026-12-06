// PostHog destination, without the PostHog SDK. Events go to `/ingest/<region>/…` on the app's own address; vercel.json
// relays that path to PostHog, so ad blockers that block posthog.com don't drop them. Customer sessions only (via
// remoteAdapter), anonymous (no person profiles, no cookies, no storage), and nothing outside the event catalog's
// allow-listed props is ever sent. Off unless VITE_POSTHOG_KEY is set at build time.
import { remoteAdapter, type AnalyticsAdapter } from './record.ts';
import type { AnalyticsEvent } from './catalog.ts';

export type PostHogRegion = 'us' | 'eu';

export function posthogAdapter(key: string, region: PostHogRegion = 'us'): AnalyticsAdapter {
  // No trailing slash: Vercel rewrites do not match `/ingest/us/i/v0/e/` (404), and PostHog accepts the path without it.
  const url = `/ingest/${region}/i/v0/e`;
  const referringDomain = (() => {
    try { return document.referrer ? new URL(document.referrer).hostname : '$direct'; } catch { return '$direct'; }
  })();

  return remoteAdapter((e: AnalyticsEvent) => {
    const body = JSON.stringify({
      api_key: key,
      event: e.name,
      timestamp: e.ts,
      properties: {
        ...e.props,
        distinct_id: e.session,
        $process_person_profile: false,
        $pathname: location.pathname,
        $referring_domain: referringDomain,
        $lib: 'formiq',
        schema_v: e.v,
        stage: e.stage,
        scenario: e.scenario,
        mode: e.mode,
        assistant: e.assistant,
        elapsed_ms: e.elapsedMs,
      },
    });
    // sendBeacon survives the tab closing straight after a click; fetch keepalive is the fallback.
    const blob = new Blob([body], { type: 'application/json' });
    if (navigator.sendBeacon?.(url, blob)) return;
    fetch(url, { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {});
  });
}

/** The visitor's browser asks sites not to track (Global Privacy Control). Respected: no remote analytics. */
export const optedOut = () => (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
