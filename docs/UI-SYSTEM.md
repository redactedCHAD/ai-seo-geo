# The product interaction layer

Fourteen interaction patterns adapted from [Interior](https://www.interior.dev/) for SEO GEO GO's cream, yellow and ink visual system. These are native browser implementations of the supplied React examples; they do not add a second frontend framework or a Tailwind runtime. The upstream MIT notice is retained in [INTERIOR-LICENSE.txt](../site/INTERIOR-LICENSE.txt).

| Component | Product use | Behavior |
| --- | --- | --- |
| Hold to Confirm | Start an accepted account audit | Hold for 1.2 seconds; releasing drains the sweep. Window blur, hidden tab, pointer cancellation or moving away cancels. A conventional confirmation dialog provides an alternative to holding. Scope acceptance and the server's plan/credit checks still apply. |
| Spring Switch | Optional report narrative and working copy | The existing checkbox retains its form value. Click, Space, left/right arrows, drag and flick are supported. Dragging does not trigger a second click change. |
| Popover | Free-preview scope, Google evidence, audit interpretation and saved-snapshot notes | Viewport collision handling, capped content, origin-aware arrival, Escape/outside/focus dismissal and focus return. Existing detailed metric/source tooltips remain available. |
| Dropdown | Report versions, GSC/GA4 input modes and selected properties | The original select remains the source of truth. The overlay skips disabled options, supports arrows/Home/End/typeahead, caps its height and dispatches the original input/change events on commit. |
| Segment Meter | Live source collection and completed source coverage | Actual done/total counts, hatched unfilled segments and a labelled meter. An unknown total is a preparing state. Completion does not imply that every requested source succeeded. |
| Quota Ring | Account report-credit allowance | Uses the account's current non-expired credit grants. Used and remaining credits are explicit; a super-user displays unlimited, and no plan displays no active allowance. The animated arc and percentage move together. |
| Spark Bars | Splash saved-data preview and dashboard search activity | One bar per actual observed date. Pointer and keyboard inspection change the readout; a daily-value table is available. The dashboard card shows the last 28 observed days. |
| Heat Cells | Saved and customer dashboard search activity | Actual daily impressions, a four-level scale, and one keyboard focus stop. Missing dates are hatched and announced as unobserved; zero observations remain zero. Arrow keys inspect days or weeks. |
| Segmented Control | Splash evidence and property views, account navigation, dashboard metric/filter choices | A shared thumb follows the current choice. Arrow keys, Home and End move between enabled options. Original app handlers and selected-state attributes remain the source of truth. |
| Status Tag | Account report cards, private source cards and live collection | Actual queued/running/complete/partial/failed/missing states use distinct words, marks and tones. Partial is never presented as complete, and unknown states stay unknown. |
| Reading Progress | Both saved report dossiers and dashboard sections | A 24-step scroll indicator with an approximate remaining reading time based on actual text. It is explicitly reading progress, not audit collection progress; it is hidden while a private audit is queued/running and in printed output. |
| Filter Grid | Account reports and saved/private source inventories | Search and category filters combine. Counts describe the current search. Existing cards exit and rearrange without new data collection or deletion; empty results have a clear message. |
| Loading Button | URL submissions, sign-in, profile saves and private exports | Pending, success and error faces reserve the same width. Repeated actions share one pending promise. Success appears only after the action resolves; exports say Ready rather than claiming a file was saved. |
| Copy Button | Saved pitches, private section handoffs and guest report links | Copies the actual text with an acknowledged success state and two-second reset. A selection-preserving fallback is available; denied copy attempts show failure rather than a false checkmark. |

## Implementation

### Collection and completion polish

The report workflow composes these existing patterns into a compact three-phase collection panel and a native **research receipt** dialog. Website → research → report/handoff advances only from the worker's recorded phase. The existing floating source mark remains compact; the recent-source trail contains stages actually observed by polling, not a decorative loop of every supported vendor. Google Search, Meta Ad Library and Reddit-filtered search use recognizable marks with truthful source labels. The pause button stops decorative motion while collection continues; reduced-motion preferences suppress it automatically.

The receipt opens once when a visible page observes its current job transition from queued/running to complete/partial, with a session-level seen marker. It does not automatically interrupt older snapshots, already-completed reports or hidden tabs. It remains available from the report toolbar and a small overview strip. Escape, visible close/read buttons, focus restoration, metric definitions and direct failed-call/source-ledger inspection are supported.

Counts come from the selected immutable snapshot: normalized metric observations, reviewed HTML pages, deduplicated planned research calls, identified provider APIs, retained evidence IDs and actual AI answer states. Website/catalog records are not provider calls. Routing infrastructure is not an additional identified provider. One provider can supply multiple endpoints or engines. Missing/failed work and unresolved usage remain visible; counts are not a quality score. Older public sample fragments show unavailable collection totals rather than invented counts.

Implementation: `tool/collection-receipt.mjs`, `app-ui/progress.mjs`, `app-ui/report.js`, and `app-ui/report.css`. The report's original styling, core layout, stored evidence and historical export bytes are preserved. Optional Google inputs in the account audit form now start collapsed. Invitation fragments reopened in the same workspace tab are captured and cleared before reload.

Validation uses pure semantic tests plus desktop/mobile browser fixtures built from the real December 26 acceptance report. It covers accurate counts, source definitions, one-time observed completion, manual reopening, nested evidence inspection, Escape/focus return, reduced motion and truthful older-sample fallback. This polish does not run another metered scan or approve paid launch.

- Shared renderers and interaction behavior: `site/premium-ui.js`.
- Shared styles and reduced-motion overrides: `site/premium-ui.css`.
- Account wiring: `app-ui/app.js`, `app-ui/index.html`.
- Private report wiring: `app-ui/report.js`, `app-ui/report.html`.
- Collection meter and compact provider animations: `app-ui/progress.mjs`.
- Both saved examples: `dashboard/app.js`, `dashboard/index.html`.
- Splash evidence preview: `site/product.js`.

The component layer progressively enhances native form controls. Keep original control IDs, labels, events and ownership checks. A visual choice never changes server entitlements, report visibility or a report's historical evidence.

Chart content is escaped before rendering. A customer without date-grain GSC evidence gets no invented chart. Saved examples continue to use the original published data. Offline dashboard exports embed the shared styles and behavior so the new charts also work without a network connection.

## Verification

Automated checks cover unknown/zero/missing observations, untrusted labels, finite and unlimited quotas, hold cancellation, single confirmation, disabled actions, honest status tags, reading bounds, combined filtering and async action deduplication/failure. Browser checks cover keyboard navigation, switch keys, popover placement/focus, chart inspection, filter results, clipboard equality and reading completion. Use local fixtures for asynchronous and hold-to-confirm testing: do not start paid research merely to check an animation.
