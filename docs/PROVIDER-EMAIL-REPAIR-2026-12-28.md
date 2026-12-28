# Provider settlement and scheduled-email acceptance · December 28, 2026

**Live billing OFF · Ads OFF · Public paid intake OFF**

## Ranked-keyword coverage

The failures came from the team's connected DataForSEO tool, not an invalid ranked-keyword request. Saved responses explicitly report `Payment Required` (40200) and zero cost. Treg's archived call metadata confirms the own-tool route. This external account is still unfunded; no payment, top-up, credential removal or global integration change was performed.

New accepted plans use Serpstat for ranked-keyword research, with its own provider label and a bounded 20-row quote. There is no automatic replay of failed DataForSEO requests through another provider. DataForSEO remains in use for other planned services; historic examples and customer snapshots retain their original source identities.

Two targeted live validations cost $0.0015 total. Serpstat returned no indexed rows for DistroPixel (its explicit `Data not found` result), and returned actual position, volume, CPC, difficulty and ranking URLs for inbeat.agency. Empty index coverage is preserved as unknown coverage, not proof of no rankings. A deployed hosted plan quoted the new source successfully. No whole audit was rerun for this repair.

## Charge reconciliation

Five historical failed ranked-keyword calls were reconciled to **$0** through the owner-only audited reconciliation RPC. Each original compressed evidence object was downloaded and its raw-response SHA-256 verified before reading the provider's explicit zero-cost refusal. Four returned per-task refusals and one returned the top-level refusal shape. The last verification found **zero unresolved failed ranked-keyword charges**.

No missing-cost timeout was inferred free. A focused transport helper recognizes only these explicit zero-cost DataForSEO refusal shapes. Original snapshots, raw evidence and exports were not rewritten; a historical snapshot may still show its original `costsComplete:false` observation, while current cost-ledger reconciliation is complete for these calls.

## Scheduled delivery and exhausted-retry alert

Function deploy `6b328ca00f694af5cbb4b146` included the retry-alert changes. At **16:23:36 UTC**, acceptance queued a test report-ready notice for the owner-controlled browser account and a controlled failure fixture starting at attempt four. No manual dispatch or queue-drain invocation followed.

At **16:25:21 UTC**, both the scheduled report-ready notice and `SEO GEO GO operations need review` alert arrived in the mailbox. The good queue row was `sent`, attempt one, with a provider receipt; the controlled bad kind reached attempt five and stayed undelivered. This exercises the real scheduled dispatcher and exhaustion alert without inducing an upstream outage or sending failed notices to a customer. The exhausted fixture was deleted after its receipt was saved.

Operational alerts now include retry exhaustion, aged pending mail and expired sending leases. The scheduled dispatcher checks them every five minutes. Owner alerts deduplicate daily; this is notification suppression, not deletion of the underlying alert. Operator view also uses the same alert classification.

For a real exhausted message, inspect provider acceptance and its idempotency key before any manual replay. Automated retries are limited to the provider-idempotency safety window (20 hours, five attempts). Preserve accepted receipts; do not reset an aged/uncertain message and assume it was not delivered. This acceptance does not establish a delivery SLA or prove recovery from every provider outage.

## Verification and policy review

The complete local suite passed **57 tests**, including source planning, Serpstat field normalization, explicit-zero settlement, unknown-cost preservation and retry-alert classification. Build and deployment passed. The separate [partial-report/refund policy draft](PARTIAL-REPORT-REFUND-POLICY-DRAFT.md) is for owner review and has not replaced customer terms. Automatic useful-partial thresholds, support credit restoration and refund promises in that draft are proposals requiring implementation and approval.

Private receipts are in `.local/browser-flow/`; no credentials, customer exports or mailbox tokens are published.
