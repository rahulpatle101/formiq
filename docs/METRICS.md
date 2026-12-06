# FORMIQ — Success metrics and event instrumentation

Status: prototype instrumentation, added in session 13 (2026-12-05). Since 2026-12-06, customer sessions can go to PostHog (no SDK; a same-address `/ingest` relay in `vercel.json`) when the build has `VITE_POSTHOG_KEY`. Without it, events go to the console logger only. Demo and internal sessions never leave the browser.

## The story this measures

A buyer arrives and starts a conversation (typed or tapped). Their needs become a summary, they see a layout in 3D and compare options, and they finish with a **project brief** they can download, email or turn into a quote request. A supplier then decides whether that request is a real, qualified lead.

The prototype can measure the first half of that story honestly. The second half (delivery, submission, supplier acceptance) needs real infrastructure. Until it exists, those events are **defined but never emitted**.

## Metrics

| Level | Metric | Definition | Measurable today? |
|---|---|---|---|
| **Prototype primary** | Brief completion rate | Sessions with `brief_generated` ÷ sessions with `conversation_started` (customer mode only) | Yes |
| **Commercial North Star** | Supplier-accepted qualified enquiries per 1,000 eligible visitors | Count of `lead_qualified` where `accepted = true` ÷ eligible website sessions × 1,000 | No. Needs a live site, real submissions and supplier review |
| Supporting | Conversation start rate | `conversation_started` ÷ `experience_viewed` | Yes |
| Supporting | Requirements completion rate | `requirements_completed` ÷ `conversation_started` | Yes |
| Supporting | Configuration exploration rate | `configuration_viewed` ÷ `requirements_completed` | Yes |
| Supporting | Scenario comparison rate | `scenario_compared` ÷ `configuration_viewed` | Yes |
| Supporting | Time to first useful configuration | Median `elapsedMs` on `configuration_viewed` | Yes |
| Supporting | Brief download rate | Sessions with `brief_downloaded` ÷ sessions with `brief_generated` | Yes (it measures the print dialog opening, not a saved file) |
| Supporting | Email request rate | Sessions with `email_brief_requested` ÷ `brief_generated` | Yes (the request only; delivery is simulated) |
| Supporting | Quote request conversion | `quote_request_submitted` ÷ `brief_generated` | No. Only `quote_request_started` can be measured today |
| Supporting | Supplier lead acceptance rate | `lead_qualified (accepted)` ÷ `quote_request_submitted` | No |
| Supporting | Customer-reported improvement in understanding | Share of `experience_feedback` answers that are `much_clearer` or `somewhat_clearer` | Yes (optional, so response bias applies) |

**Arrival: don't assume a longer intro helps.** Compare `conversation_started ÷ experience_viewed` and early abandonment (sessions with `arrival_started` but no further event) between `variant = full` and `variant = short`, and against `arrival_completed.ms` / `hero_interactive.ms`. If the full arrival doesn't lift the start rate, shorten it or make `short` the default. `visit` is per browser session only (nothing persistent is stored), so "returning" means a reload or revisit in the same tab session.

**Commercial impact must be judged against a baseline.** Compare each metric with the supplier's existing enquiry rate before launch, or run a controlled test. Enquiries that pass through FORMIQ are *attributed*, not *incremental*: some of those buyers would have enquired anyway.

## Events

Every event carries an anonymous session ID (random, kept in memory for one page load, never stored), a timestamp, the journey stage, the elapsed time since the session started, a scenario token (for example `density_used`), the session mode, and `assistant: simulated`.

Properties are limited to enums, counts and flags. A runtime allow-list drops anything that could be free text: names, emails, conversation content, budget amounts, weights or locations never reach analytics.

The source of truth is `src/measure/catalog.ts` (`EVENT_DEFS`).

| Event | Trigger | Success condition | Repeats? | Emitted by |
|---|---|---|---|---|
| `experience_viewed` | App or film mounts | Journey shell rendered | Once | Browser |
| `conversation_started` | First assistant message, or first guided-intake answer | Need expressed (`method`: typed / guided) | Once | Browser |
| `requirements_completed` | Journey first reaches Summary | Summary on screen (`known`, `open` counts) | Once | Browser |
| `configuration_viewed` | Journey first reaches Options | 3D layout shown (`layout`) | Once | Browser |
| `scenario_compared` | After Options, layout or new/used changes | Two scenarios seen (`compared`) | Once | Browser |
| `budget_adjusted` | Budget value changes | Value differs (amount never sent) | Yes | Browser |
| `brief_generated` | Journey first reaches Project brief | Brief assembled from current state | Once | Browser |
| `brief_downloaded` | "Download PDF" opens the print dialog | Dialog opened (a saved file can't be observed) | Yes | Browser |
| `email_brief_requested` | Valid address submitted | Accepted by the form (`delivery: simulated`) | Yes | Browser |
| `email_brief_sent` | Email provider confirms delivery | Provider acknowledgement | Once | **Server**: never emitted in the prototype |
| `quote_request_started` | Quote contact step opens | Step shown | Once | Browser |
| `quote_request_submitted` | Endpoint accepts the enquiry | Server acknowledgement + reference | Once | **Server**: never emitted in the prototype |
| `lead_qualified` | Supplier accepts or rejects the enquiry | Supplier decision recorded | Once | **Supplier**: never inferred from downloads or emails |
| `experience_feedback` | Optional clarity question answered | One of three answers | Once | Browser |
| `arrival_started` | The page mounts and an arrival plays | `variant` (full / short / reduced), `visit` (first / returning) | Once | Browser |
| `arrival_completed` | The arrival finishes on its own | `ms`: real elapsed time from start | Once | Browser |
| `arrival_skipped` | Skip intro, Escape, click/tap, scroll, or the 6 s safety timeout | `ms` and `method` | Once | Browser |
| `hero_interactive` | The primary CTA is on screen | `ms` since navigation start: real time-to-usable | Once | Browser |
| `asset_load_failed` | Display fonts, the 3D scene/WebGL or the assistant character fails | `asset` and the `fallback` used; the page carries on | Per failure | Browser |

## Keeping data clean

- **Modes.** `customer` (production sessions), `internal` (dev builds or `?internal`) and `demo` (the `/demo/` film, always). Adapters declare which modes they accept. The future remote adapter (`remoteAdapter()` in `src/measure/record.ts`) accepts `customer` only, so film playback and internal testing never reach product metrics.
- **No duplicate milestones.** Milestone events fire once per session, even if the trigger repeats (going back and forth, React StrictMode).
- **No fake successes.** The type system has no "simulated" value for `email_brief_sent` or `quote_request_submitted`, and the browser code never emits them.
- **Lead handoff.** `src/lead/handoff.ts` builds the structured supplier handoff: contact details (only with consent and a valid email), requirements, preferences, budget and timeline if given, configuration, open questions and notes. It starts as `qualification: unreviewed`. In the prototype it's shown as a preview, then discarded.

## Before going live (needs approval)

1. Choose an analytics destination (first-party endpoint or an approved vendor), then wire `remoteAdapter()`.
2. Add a server-side email sender and a quote endpoint. Emit `email_brief_sent` and `quote_request_submitted` from the server's acknowledgement.
3. Give the supplier a way to record `lead_qualified` (CRM field or a simple review link).
4. Record a baseline enquiry rate before launch.
5. Review consent wording, retention and the privacy notice with the supplier.
