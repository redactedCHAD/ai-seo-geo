# December 27 deployment and sandbox acceptance

Production deploy: `6b315771179d88d67ae4ffd7`, canonical origin https://seogeogo.com. Terms, cancellation and support routes return 200. Public config reports test mode, live billing false and public paid intake false. No ads were activated.

The deployed build includes the paid-invoice eligibility correction: only a positive paid invoice for the current active subscription can grant paid credits. Old-subscription, unpaid, zero-amount and non-cycle invoices are excluded. The complete local suite passes 52 tests.

## Observed checks

- A fresh non-admin account signed up through the public Supabase signup API. Its branded confirmation email was actually received in the owner-controlled mailbox. Following that link confirmed the email; password sign-in and hosted account lookup passed. Supabase returned 303; the historical helper incorrectly required 302. The test account is admitted by the existing normalized tester policy, so this does not establish arbitrary public customer admission or browser signup acceptance.
- An isolated sandbox account obtained a real Stripe test subscription and saved test card. Repeated signed subscription events produced exactly one trial credit. Cancellation was stored and a canceled-account job request was rejected.
- A subsequent real Stripe sandbox subscription produced a positive paid invoice. Replaying its signed event twice with the same event ID and once with another ID produced one invoice-derived four-credit grant. The existing trial grant count remained one. The disposable subscriptions were canceled afterward.
- The invoice test uses real Stripe test objects replayed with a test signature against the hosted webhook. It does not establish native Stripe webhook delivery, a test-clock renewal, failed-payment recovery, or a full browser Checkout conversion.

Private receipts are under `.local/launch-acceptance/` and `.local/stripe-fulfillment-smoke.json`. Credentials and raw receipts are excluded from Git.

## Still open

Full browser signup → Checkout → trial → new report → second refresh; a new metered report and its budget; failed-card/retry and actual renewal delivery; delivered lifecycle notices; owner acceptance. Prior report acceptance remains historical evidence, not a fresh run. L04/L05 stay open. Billing and advertising remain disabled.
