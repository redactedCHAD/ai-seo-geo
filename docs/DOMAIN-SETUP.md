# seogeogo.com cutover

Canonical serving origin: `https://seogeogo.com`. The domain uses GoDaddy DNS and the existing SEO GEO GO Netlify project. `www.seogeogo.com` redirects to the apex.

The Netlify project setting `built_with_badge_enabled` was turned off and verified on December 15, 2026. This required no DNS change, plan purchase or CSS hiding. A fresh live page load had no badge iframe.

## GoDaddy DNS records

| Type | Name | Value | TTL |
| --- | --- | --- | --- |
| A | `@` | `75.2.60.5` | 1 hour |
| CNAME | `www` | `seogeogo.netlify.app` | 1 hour |

Use these standard-network records from [Netlify's external DNS guide](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/). Replace conflicting apex parking A records and an existing conflicting `www` record. Preserve MX, TXT and unrelated subdomain records. Nameservers can remain at GoDaddy.

## Cutover completed December 15, 2026

The conflicting GoDaddy forwarding was removed by the owner. The authoritative apex now has only `75.2.60.5`; www points to the Netlify hostname. Netlify issued a Let's Encrypt certificate for both domains, with automatic renewal and HTTPS enforcement.

Supabase site URL is `https://seogeogo.com/app/`. Exact app return URLs for the apex, www and previous Netlify hostname are retained for existing email links. Only the site URL and additional redirects changed; SMTP and templates stayed intact. Production APP_ORIGIN is `https://seogeogo.com`; LIVE_BILLING_ENABLED remains `false`. Stripe's existing test webhook and billing portal now use the custom domain. The Treg return-host allowlist includes the apex and www, preserving its previous host and usage limits. Managed Auth activation is a separate provider dependency.

The build redirects old Netlify-host links to the new origin while preserving paths and queries. The splash canonical URL and product documentation use the custom domain. No historical report data was migrated or rewritten.

## Future domain changes

DNS alone does not complete an app cutover. Attach the custom domain and its www counterpart to the existing Netlify project, provision and verify HTTPS, deliberately choose the canonical domain, then update Supabase site/redirect URLs, the server APP_ORIGIN, Treg Google return hosts, Stripe sandbox return/webhook URLs and any account-email links that use the serving origin. Keep live billing disabled.

Verify guest submissions, private signup/sign-in, report ownership, exports and OAuth return routing on the new origin before treating the custom-domain launch as complete. Keep the current Netlify deployment available during this process.
