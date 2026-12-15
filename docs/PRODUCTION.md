# SEO GEO GO · Deployment and operations

**Current origin: https://seogeogo.com · Hosted beta · Live billing OFF**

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
| Email | Resend SMTP through Supabase Auth; branded confirmation, magic-link and recovery templates |
| Billing | Dedicated Stripe sandbox prices, webhook and portal; live charging disabled |

The operator SQLite workspace and ignored `.local/` files are private. Public sample reports are intentionally published saved examples. Account evidence is not copied into the static sample dataset.

## Configure

Use Node 22.13+. Start with `.env.example` and store actual values only in ignored `.env` and server-side deployment configuration. Never expose Supabase service-role, Stripe, Treg, SMTP or dispatch secrets through frontend variables.

- `APP_ORIGIN=https://seogeogo.com`
- `LIVE_BILLING_ENABLED=false`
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
- www and the old Netlify hostname preserve paths and queries while redirecting to seogeogo.com.
- `/api/app/config` reports the expected origin, test mode and `liveBillingEnabled:false`.
- Login/recovery return to the new origin; account APIs reject missing/foreign identities.
- Existing customer report versions, hashes and downloads remain unchanged.
- No server secrets, customer archives or `.local/` files entered the public output.

Use saved fixtures/read-only requests for routine release verification. A new audit can incur provider spend; scope and budget fresh acceptance runs deliberately. A green response code does not by itself establish email delivery, report quality or payment fulfillment.

## Worker capacity and recovery

The current hosted worker has a twelve-minute deadline inside Netlify's background execution window. Preserve leases/fencing, per-source checkpoints, uncertain-call reconciliation and credit refund behavior. A timeout is not proof an upstream request was free or safe to replay.

`npm run worker` invokes the older saved-report worker, not an always-on hosted research service. A future VM service needs a reviewed wrapper around the research claim/execution path and graceful shutdown. Follow the hosting decision in the roadmap rather than enabling two competing dispatch paths.

## Incident and rollback outline

1. Pause new guest/account intake separately if the incident requires it; keep existing report access available where safe.
2. Record affected job/provider IDs and reconcile running leases and uncertain charges. Do not erase evidence or replay paid calls blindly.
3. Restore the last known good Netlify deploy for a code regression. Keep the canonical origin, current secrets and live-billing-off setting aligned.
4. Handle database changes with a reviewed forward repair or tested restoration; an older frontend deploy does not undo a migration.
5. Verify ownership, queue state, credits, old report hashes and exports before resuming intake.

Detailed admin controls, alerts, retention/deletion, backup restoration and paid-launch acceptance are remaining work in the [phased production plan](HOSTED-PRODUCT-PLAN.md). Do not present this outline as an implemented incident-management system.
