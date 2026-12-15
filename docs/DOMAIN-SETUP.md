# seogeogo.com cutover

Current serving origin: `https://seogeogo.netlify.app`. The domain is registered at GoDaddy; it is not yet attached to the Netlify project or configured as the application's origin.

The Netlify project setting `built_with_badge_enabled` was turned off and verified on December 15, 2026. This required no DNS change, plan purchase or CSS hiding. A fresh live page load had no badge iframe.

## GoDaddy DNS records

| Type | Name | Value | TTL |
| --- | --- | --- | --- |
| A | `@` | `75.2.60.5` | 1 hour |
| CNAME | `www` | `seogeogo.netlify.app` | 1 hour |

Use these standard-network records from [Netlify's external DNS guide](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/). Replace conflicting apex parking A records and an existing conflicting `www` record. Preserve MX, TXT and unrelated subdomain records. Nameservers can remain at GoDaddy.

DNS alone does not complete the app cutover. Attach the custom domain and its www counterpart to the existing Netlify project, provision and verify HTTPS, deliberately choose the canonical domain, then update Supabase site/redirect URLs, the server APP_ORIGIN, Treg Google return hosts, Stripe sandbox return/webhook URLs and any account-email links that use the serving origin. Keep live billing disabled.

Verify guest submissions, private signup/sign-in, report ownership, exports and OAuth return routing on the new origin before treating the custom-domain launch as complete. Keep the current Netlify deployment available during this process.
