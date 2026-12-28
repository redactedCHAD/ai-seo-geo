# SEO GEO GO · Deployment and operations

**Current origin: https://seogeogo.com · Hosted beta · Live billing OFF**

December 28 provider/email update: new ranked-keyword plans use Serpstat explicitly; the connected DataForSEO Labs account remains unfunded. Historical zero-cost refusals have audited reconciliation. Customer email dispatch runs every five minutes and reports exhausted/aged retries to the owner. Scheduled delivery and alert arrival were verified; see [acceptance receipt](PROVIDER-EMAIL-REPAIR-2026-12-28.md). The proposed refund policy remains an unpublished draft.

For the current commercial release decision, use the [December 26 paid-acquisition punch list](PAID-ACQUISITION-LAUNCH.md). Cold paid subscription traffic is not yet approved: invitation gates, test-only billing, offer/preview alignment, public policies/support, conversion measurement and operational acceptance remain. GSC/GA4 is optional and not a gate for the accurately described public-data offer.

This guide describes the current deployment. The [production roadmap](HOSTED-PRODUCT-PLAN.md) defines remaining launch work and the proposed admin dashboard. Earlier scaffold-only instructions are preserved in [the archived deployment notes](archive/PRODUCTION-before-production-roadmap.md).

## Current stack

| Component | Location / behavior |
| --- | --- |
| Frontend | Netlify project `seogeogo`; publishes only `publish/` |
| API | `backend/functions/`; verified account or isolated guest-ticket authorization |
| Accounts / database | Separate SEO GEO GO Supabase project; owner RLS |
| Private outputs | Supabase private Storage; ownership-checked downloads and immutable report artifacts |
| Collection | Netlify research background function calling `worker/research.mjs`; leased queue claims and checkpoints |
| Scheduled recovery | `research-reconcile.mjs`; checks stalled jobs and dispatches queued work every five minutes |
| Guest retention | `research-retention.mjs`; dry-run by default, purge requires two reviewed server flags |
| Operations health | `research-health.mjs`; daily queue, cost, provider and webhook checks; private owner console and optional owner email |
| Email | Resend SMTP through Supabase Auth; branded confirmation, magic-link and recovery templates |
| Billing | Dedicated Stripe sandbox prices, webhook and portal; live charging disabled |

The operator SQLite workspace and ignored `.local/` files are private. Public sample reports are intentionally published saved examples. Account evidence is not copied into the static sample dataset.

## Configure

Use Node 22.13+. Start with `.env.example` and store actual values only in ignored `.env` and server-side deployment configuration. Never expose Supabase service-role, Stripe, Treg, SMTP or dispatch secrets through frontend variables.

- `APP_ORIGIN=https://seogeogo.com`
- `LIVE_BILLING_ENABLED=false`
- Temporary F&F claims: `FF_TRIAL_ENABLED=true`, service-only finite campaign/redemption tables, migration `202612260001_friends_family_trial.sql`. This bypasses Stripe only for the [capped no-card evaluation](FRIENDS-FAMILY-TRIAL.md), not ordinary public paid onboarding. An enabled flag does not grant credits without a verified user and valid private invitation.
- Separate SEO GEO GO Supabase URL/service key plus the browser-safe publishable key.
- Existing scoped Treg research credential and separate owner/guest identities; retain provider and preview limits.
- Stripe **test** secret, product prices, webhook signing secret and portal configuration.
- Research enable/dispatch settings and the explicit preview expiry/limits.

Preserve existing environment scopes and unrelated settings when changing values. Do not import an entire local environment or reset remote configuration blindly. Keep Pathworthy's project, tables and entitlements separate.

Supabase Auth site URL: `https://seogeogo.com/app/`. Exact app redirect URLs include apex, www and the previous Netlify host for compatibility. Its SMTP/templates are existing configured resources. See [domain setup](DOMAIN-SETUP.md) before changing an origin.

Apply reviewed migrations from `supabase/migrations/` in order, to the correct product project. Review RLS/private Storage before opening account reports. Existing hosted research tables and migrations are implemented; this is no longer the original saved-report-only scaffold.

## Build and deploy

```sh
npm ci
npm test
npm run build
```

Builds render saved evidence without provider collection. Run the allowlist/secret checks before publishing. Deploy `publish/` and `backend/functions` to the existing `seogeogo` project using its current Netlify configuration. Do not rebuild or run build-producing tests while a deploy is uploading.

Record the source commit, deploy ID, migration version and any changed server setting. A deployment must pick up changed function environment variables; updating a setting alone is not proof the active functions use it.

## Verify after a release

- Splash, workspace and saved dashboard return successfully over HTTPS.
- `/watch/` serves the narrated VSL, captions and explicit trial links. `intent=trial` opens signup; the selected plan intent survives the email-verification return for up to 24 hours. It never submits checkout automatically. The beta invitation gate and live-billing-off control still apply.
- www and the old Netlify hostname preserve paths and queries while redirecting to seogeogo.com.
- `/api/app/config` reports the expected origin, test mode and `liveBillingEnabled:false`.
- Login/recovery return to the new origin; account APIs reject missing/foreign identities.
- Existing customer report versions, hashes and downloads remain unchanged.
- No server secrets, customer archives or `.local/` files entered the public output.

Use saved fixtures/read-only requests for routine release verification. A new audit can incur provider spend; scope and budget fresh acceptance runs deliberately. A green response code does not by itself establish email delivery, report quality or payment fulfillment.

## Worker capacity and recovery

The current hosted worker has a twelve-minute deadline inside Netlify's background execution window. Preserve leases/fencing, per-source checkpoints, uncertain-call reconciliation and credit refund behavior. A timeout is not proof an upstream request was free or safe to replay.

Provider attempts are indexed before the external request. A stalled attempt with an unknown charge is marked `uncertain` and appears in the owner console. Record a verified cost there only after checking provider evidence; the action is idempotent and logged. It does not replay the provider request or alter a historical report artifact.

## Retention and restore gate

Customer report versions remain private and retained until the account owner requests deletion. Guest preview links expire after 30 days. The scheduled retention worker counts expired, terminal guest previews in dry-run mode; it does not delete data unless **both** `GUEST_RETENTION_PURGE_ENABLED=true` and `BACKUP_RESTORE_VERIFIED=true` are set server-side.

The December 19 application recovery drill restored 20 application tables and verified 666 private objects, including 11 report artifacts. Guest, hosted and imported reports rendered in an isolated browser check. The application-recovery and deletion flags are configured following that drill. This does not establish recovery of managed Supabase Auth or the hosted project. See [the recovery scope and evidence](DATA-OPERATIONS.md).

The guest purge removes the expired guest job's private objects before its database rows; customer jobs and active previews are outside its scope. If object deletion fails, the database record remains for retry. Customer saved-research deletion is available in Profile with a 24-hour cancellation window, subscription/research blockers and a fenced background worker. It preserves identity, billing, connection and support records. Account closure is a separate operation.

`npm run worker` invokes the older saved-report worker, not an always-on hosted research service. A future VM service needs a reviewed wrapper around the research claim/execution path and graceful shutdown. Follow the hosting decision in the roadmap rather than enabling two competing dispatch paths.

## Operations alerts

The owner control room shows aged queued jobs, expired leases, unresolved provider charges, repeated provider failures and delayed or failed Stripe webhook events. A scheduled health check runs daily at 09:15 UTC. Set `OPS_ALERTS_ENABLED=true`, `OPS_ALERT_EMAIL` and a server-only `RESEND_API_KEY` to email the owner when an alert exists. Email requests use a daily idempotency key. Review the provider's accepted response and verify delivery separately; do not count API acceptance as inbox delivery. The console and check use bounded recent records, so investigate older history in Supabase if counts may exceed the query limits.

Keep the email key scoped to sending and restricted to the verified sender domain. Do not expose it in browser variables or static output.

## Incident and rollback outline

1. Pause new guest/account intake separately if the incident requires it; keep existing report access available where safe.
2. Record affected job/provider IDs and reconcile running leases and uncertain charges. Do not erase evidence or replay paid calls blindly.
3. Restore the last known good Netlify deploy for a code regression. Keep the canonical origin, current secrets and live-billing-off setting aligned.
4. Handle database changes with a reviewed forward repair or tested restoration; an older frontend deploy does not undo a migration.
5. Verify ownership, queue state, credits, old report hashes and exports before resuming intake.

Application-level recovery, customer research-deletion requests and delivered owner alerts have evidence in [data operations](DATA-OPERATIONS.md). Off-device backup/key recovery, managed Auth/project restoration, emergency intake controls and paid-launch acceptance remain in the [phased production plan](HOSTED-PRODUCT-PLAN.md). Do not present this outline as a complete incident-management system.
