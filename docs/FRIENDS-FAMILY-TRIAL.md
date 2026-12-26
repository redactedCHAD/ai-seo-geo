# Temporary friends-and-family evaluation

**One full report · Seven days after activation · Verified email · No card · No subscription or automatic renewal. Live billing and ads stay off.**

The owner approved a shared invitation capped at 25 redemptions. The initial invitation accepts claims until January 2, 2027 at 21:39 UTC (14:39 Mountain time). A successful claim starts that account's own seven-day period. Existing reports remain readable/downloadable after its credit expires. The main campaign's gross research reservation ceiling is $25, including failed/refunded attempts; this is not a promise that $25 will be spent.

## Sharing and signup

The private link is stored in ignored `.local/ff-trial/invite.json`. Do not commit it or publish it in the splash, ads or documentation. The token sits in the URL fragment and is removed from the address bar once captured. It is retained locally for up to seven days so the same browser's verification return can recover the invitation. Someone verifying on another device should reopen the original invitation after sign-in.

1. Open the owner-provided invitation and create an account.
2. Receive and open the branded verification email in the same browser.
3. Choose **Activate my free trial**. The account gets exactly one report credit.
4. Choose **New audit**, enter the website and useful business context, and review the research plan.
5. Explicitly accept the plan. Follow collection to the business-owner dashboard, inspect sources and export the report or Markdown.

No Stripe customer, Checkout session or subscription is created by this entitlement. It is distinct from the existing seven-day card-required commercial trial. A family claim consumes the account's lifetime trial eligibility; it does not grant an additional later Stripe trial. Gmail/Googlemail dot and plus aliases are canonicalized into a private identity digest to prevent repeated family grants across aliases. Other email providers use their exact normalized address.

## Guards and limits

- Server-validated verified identity, invitation digest, campaign expiry and 25-person capacity; row/advisory locks prevent duplicate grants.
- One credit, seven days, no renewal, repeat-claim idempotency and source ownership checks. Clients cannot assign an admin role, entitlement or grant directly.
- Existing owner/admin entitlement is unchanged. Only service-assigned roles bypass credits; the family link does not provide admin access.
- Normal account queue concurrency, URL/network checks, private report authorization and deletion/intake fencing remain in force.
- Family-funded runs require a server-quoted reservation at most $1. Campaign reservations count gross accepted attempts, do not automatically refund when a credit is returned, and stop at $25. At most two family-funded attempts per account per rolling day, including failed/refunded runs, prevent free retry loops. These limits bound accepted work; uncertain provider charges still require reconciliation.
- GSC/GA4 stays optional. Existing CSV ingestion is preserved; no XLSX or upload UX expansion is part of this release.
- Paid Checkout remains invitation-gated and sandbox-only. This is F&F onboarding, not approval for public paid acquisition.

## Operator commands

After applying `202612260001_friends_family_trial.sql`, use the correct product's ignored environment:

```powershell
# Creates the initial bounded campaign only if the private state has none;
# otherwise reports the same campaign and remaining capacity.
node --env-file=.env ops/family-invite.mjs

# Explicitly display the private share link for the owner.
node --env-file=.env ops/family-invite.mjs --show-link

# Close new claims on this campaign; already granted credits retain their expiry.
node --env-file=.env ops/family-invite.mjs --close
```

`FF_TRIAL_ENABLED=true` enables the authenticated redemption endpoint. Setting it false closes new claims after redeployment; already redeemed, unexpired trials can still use their one credit. Neither flag changes live billing. Do not delete the private state to silently mint replacement campaigns; review any extension, reopening or extra free-credit policy with the owner.

Use campaign metadata and counts for support; never dump identity digests, invitation tokens or private report bodies into public logs. Research deletion retains these minimum entitlement/anti-abuse records alongside billing/profile records; it is not complete account closure.

## Verification

Local tests cover duplicate/alias claims, authenticated origin, verified email, expired/invalid/full invitations, one-credit exhaustion, refund/retry and campaign reservation bounds, owner exemption and deletion/RLS fencing. Live acceptance uses a separate one-person campaign so the owner's 25 invitation places are not consumed. Detailed customer-flow evidence is recorded in the acceptance document after the run; a configured feature flag is not sufficient proof of delivery.
