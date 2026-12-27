# Browser journey and native sandbox billing · December 27, 2026

**Live billing OFF · Ads OFF · Engineering checks passed with partial-report/cost exceptions.**

## Customer journey

A fresh non-admin owner-controlled email alias signed up through the browser UI. Its actual branded email arrived and its real verification link confirmed the account. Browser sign-in and plan selection reached Stripe Checkout. The test card was entered through Stripe’s form; native webhooks established a seven-day trial and one report credit. The screenshot helper lost its page during the success navigation, so the authoritative Stripe/account state was checked separately rather than treating that automation error as failed payment.

The browser reviewed the 23-call research plan and confirmed it through the accessible confirmation dialog. The first report completed as partial with nine findings and 94 retained evidence records. A second browser submission for the same website also completed as partial with nine findings and 94 records. Both snapshots remain in the site history. The first snapshot’s HTML, Markdown and archive hashes recorded while refresh collected are unchanged after refresh completion. Downloads for both remain authorized and readable.

Refresh funding was a controlled sandbox fixture, not a second free trial: after testing early trial conversion, the disposable test subscription was replaced with a paid test subscription through Stripe’s API. Native events supplied its four paid credits. Three remain after refresh. Do not describe that fixture as a second browser purchase or natural seven-day conversion; natural conversion and renewal were exercised independently below.

Browser checks found three leading actions, historical selection, no horizontal overflow at 1440px/390px, and a generated PDF. Fresh account requests for a foreign report and archive returned 404; owner operations returned 403. The refresh HTML was 218,198 bytes, Markdown 187,880 bytes and archive 2,753,440 bytes.

## Native Stripe test-clock evidence

A separate disposable test-clock account exercised real Stripe events delivered to the hosted webhook:

- Trial converted into a paid period and exactly one four-credit invoice grant.
- A failing test card produced an open, attempted, unpaid renewal invoice and stored `past_due`; no credits were granted for that unpaid invoice.
- Paying the same invoice with the valid test card restored `active` and created one invoice grant.
- A further successful renewal produced another paid invoice and its own single four-credit grant.
- Failure and recovery were repeated while notification delivery was checked. The ledger contains one grant per paid invoice, with one original trial grant.

This complements, rather than replaces, the earlier duplicate/out-of-order signed-replay checks. No live card or live Stripe key was used.

## Lifecycle emails

Added a service-only RLS-protected queue, transition/report triggers, idempotent message keys, leased claims, bounded retries and a five-minute scheduled dispatcher. No private source evidence or report-access ticket is included in email. Messages link to the authenticated workspace and are visibly marked `[Sandbox]` in test mode.

Actual mailbox delivery was verified for trial start, trial ending, payment failure, subscription active/recovery, report ready and cancellation. Notification checks used the current report, native test-clock transitions and a separate disposable notification fixture. The reminder fixture’s trial window was deliberately shortened to two days. Queue drain/dispatch logic was manually invoked during acceptance; unattended five-minute scheduling and alert-on-exhaustion remain operational acceptance work, not proven by these sends. The notification fixture was canceled afterward.

Migration `202612270001_lifecycle_email.sql` was applied only to the separate SEO GEO GO project. The 53-test suite passed, including queue deduplication and lease/retry behavior. Function deploy: `6b317de487984f1dae8047fe`.

## Exceptions and release decision

Both reports are useful **partial** reports, not all-provider-success passes. The DataForSEO ranked-keyword route failed again. Refreshed known settled cost is $0.112726 with **one unresolved charge**; null settlement was not treated as zero. The two accepted reservations were $0.394843 each ($0.789686 total), below the stated $1 acceptance cap. Do not present known settled cost as the final delivery cost.

Keep live charging off until provider availability/settlement, partial-credit/refund policy, owner report acceptance and outstanding operational launch gates are resolved. This receipt does not approve ads, live billing, unrestricted public intake, all-source reliability or an unattended email/alert SLA.

Private browser screenshots, PDF, receipts, hashes, invoice and queue records live under `.local/browser-flow/`. No credentials, raw customer evidence or mailbox confirmation tokens are committed.
