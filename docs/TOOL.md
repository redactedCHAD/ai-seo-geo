# Local research workspace

Run `npm ci`, then `npm run dev:tool` on Node 22.13+ (Node 26 verified). Open **http://127.0.0.1:4183/tool/**. The server listens on loopback only. The public `/tool/` page is a UI preview and cannot access your computer's Treg credentials or private database.

## An audit

1. Enter a public website URL and choose a bounded crawl of 5, 10 or 25 HTML pages.
2. Optionally select a property from your current Treg team's connected Search Console / Analytics accounts, or upload one UTF-8 CSV export per source. Use **Connect Google** to launch the Treg CLI consent flow, complete it yourself, then refresh properties. GSC must cover the submitted URL; GA4 mapping requires explicit confirmation.
3. Choose authority, keyword, SERP, Lighthouse or a three-engine AI-answer sample. Supply keywords or a buyer question where required.
4. Review live catalog prices, the expected cost and conservative reservation. The planning limit is not a universal provider-side invoice cap. Routed SERP calls additionally send a $0.02 route ceiling with waterfall disabled. No metered calls occur while selecting options or quoting a plan.
5. Authorize the plan and run. The dashboard shows progress, findings, page inventory, provider responses and original evidence. Plans expire after five minutes. A run is submitted once; interrupted metered calls are not silently repeated.
6. Download the styled report (print / save PDF), Markdown handoff or complete evidence JSON. These are generated from the actual run, not the two fixed splash examples.

## What is saved

Private SQLite database: `.local/research/research.sqlite`, using WAL and foreign keys. `TOOL_DATA_DIR` may select another private directory. This folder is ignored and excluded from the published build.

| Table | Retained material |
| --- | --- |
| runs | URL, domain, configuration, purpose, state, timestamps and summary |
| evidence | Request shape, raw response bytes, source/endpoint, sanitized response headers when available, hashes, timestamps, status, errors, truncation and cost provenance |
| uploads | Exact original CSV bytes, original filename, parser metadata and SHA-256 |
| import_rows | Every parsed CSV row with its original values and row number |
| metrics | Numeric observations indexed by subject/source/metric/date, with dimensions and units |
| findings | Reviewable recommendations linked to source evidence |
| events | Collection progress, failures and lifecycle events |
| artifacts | Every version of the generated report and Markdown, with bytes and hashes |
| workspace_snapshots | Connection/resource discovery and catalog/plan snapshots |
| sync_outbox | Pending/failed/successful Supabase archive transfers |

All **collected** data is kept; collection is bounded rather than claiming to retrieve every record a provider possesses. HTML responses are limited to 2 MB and marked when truncated. CSV limits are 5 MB and 50,000 rows per source. GSC returns up to 1,000 rows per requested dimension (date, query, page). The three AI engines each receive the supplied prompt once. Unknown or failed results are never converted into zero scores. Imported users may overlap across rows; the dashboard labels row sums accordingly. Raw bodies remain available when normalized metrics do not yet cover a provider field.

No website JavaScript is executed. The crawl uses robots.txt and checks public DNS for each redirect, pinning the resolved address to the outbound connection. Private/reserved destinations, IP literals, embedded credentials and custom ports are rejected. This is not an unrestricted public crawler or a completed 12-step hosted audit engine.

## Treg connection and costs

By default the server calls the installed CLI, using `TREG_CLI` or the standard local executable location. Credentials remain in Treg's existing CLI configuration. Optional `TREG_TOKEN` enables direct REST mode, which records response billing and call-ID headers. Neither mode sends a Treg credential to the browser.

The CLI does not always expose actual billing headers. Such costs are recorded as **unknown**, alongside the catalog estimate; they are not reported as a verified zero. The complete provider payload and CLI diagnostics are retained, with credential-pattern redaction in diagnostics. OAuth tokens and application secrets are not archived.

## Growing the dataset

Runs and observations are append-only in normal use; new runs do not overwrite earlier research. Metrics preserve their source, grain, date window and unit so later comparisons need not guess how a value was obtained. Keep private customer Google evidence separate from any dataset intended for wider reuse. This implementation does not publish, train on or license customer data by default. Define retention and reuse permissions before enabling multi-user collection.

Use `npm run dataset:backup` to create a consistent SQLite backup under the private database's `backups/` directory. Do not copy only the main database file while WAL writes are in progress. Backups are not scheduled automatically yet.

## Optional Supabase archive

The user selected a **separate SEO GEO GO Supabase project**. Do not reuse Pathworthy's project or keys.

Apply `supabase/migrations/202612130001_research_archive.sql` to that separate project. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to this checkout's ignored `.env`, restart the local runner, then use **Sync to Supabase**. The migration creates a service-only metadata table with RLS and a private `research-archive` Storage bucket. It does not grant browser access.

Each transfer writes a compressed, hash-addressed JSON archive containing original CSV bytes/rows, all observations, numeric metrics, findings, events and report versions. Postgres indexes the run metadata; the full raw bundle lives in private Storage. Local records remain intact. Failed uploads leave a pending outbox entry for retry. Numeric observations are also upserted into the owner-protected `research_observations` Postgres table with subject/source/name/date indexes. Other provider fields remain available in the full raw archive; this is not a fully normalized warehouse for every provider schema. The migration and a full 212,890-byte compressed archive transfer were verified against the separate project on December 13, 2026. The real run retained 2,075 indexed observations and two versions of each report format. A consistent SQLite backup was also verified.

## Current production boundary

The local tool remains operator-only. Hosted accounts, profiles, private history/dashboards, sandbox entitlements and checkpointed Netlify execution are implemented; customer Google OAuth, full metered collection and public billing remain gated. See [HOSTED-PRODUCT-PLAN.md](HOSTED-PRODUCT-PLAN.md) for verified behavior and remaining release checks. Do not expose the local port through a tunnel or bind it to `0.0.0.0`. Netlify publishes the tool UI only; it never publishes SQLite, raw research, uploads or private archives.
