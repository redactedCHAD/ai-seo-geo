# Business-owner report

Account and guest dashboards now default to a business-owner view. The original public sample dashboards remain unchanged.

## Read, explore, act

The overview leads with up to three actions. Repeated findings with the same category, title and recommendation become one task; every recorded observation, URL and evidence ID remains accessible. Recorded issues precede applicable Lighthouse opportunities. AI-drafted recommendations are explicitly marked for verification. No implementation effort, revenue lift or ranking improvement is invented.

The original cream/yellow/black dashboard styles supply the horizontal rail, metric ledger, panels, tables, AI-question accordions and source dialog. New measurement bars show retained Lighthouse device scores and sampled brand inclusion by AI engine. AI brand inclusion and answer completion are separate measures; missing classifications remain unknown.

Explore Performance, AI & local visibility, Competitors, and Authority & outreach. The action plan suggests a first-30-day implementation sequence and a subsequent 30–90-day review cycle. It does not promise outcomes. Detailed playbook switches back to all twelve original research steps. Existing step links still work.

## Google, snapshots and downloads

GSC/GA4 are optional enrichment in a separate tab. A public-only report has no empty Google headline chart. Google metrics appear when retained evidence is present. No OAuth permissions, collection defaults or provider budgets changed in this release.

The website/library and immutable snapshot model are preserved. The new presentation reads saved observations without rewriting historical evidence or stored artifacts. A refresh continues to create a separate snapshot. Historical comparisons are not inferred from mismatched inputs.

The dashboard PDF prints the new business presentation from the selected saved snapshot. Future report generation creates a matching offline HTML/PDF and grouped Markdown handoff, retaining the detailed playbook, page inventory and provenance. Offline HTML embeds the brand font. Earlier stored HTML/Markdown/archive downloads remain their original versions.

CSV ingestion remains as implemented. XLSX parsing and broader upload UX are deferred to the final feature addition. Live billing remains disabled; prices, trial rules and payment settings are unchanged.

## Validation

- Automated tests cover grouping, severity ordering, evidence preservation, optional Google findings, missing versus zero measurements, AI inclusion classification, escaping, and snapshot non-mutation. Fixture-based full pipeline tests verify the new report, embedded font and Markdown plus all twelve original steps.
- Browser checks use a retained public-data DistroPixel acceptance fixture, with mocked report authorization responses. At 1440px and 390px, all business sections, the detailed rail, AI-question accordion and source dialog render without document overflow. This is UI verification, not a new customer signup or paid provider run.
- A printable offline report and PDF are generated locally from the same saved evidence. Private QA files remain under ignored `.local/business-report/` and are not published.

Further product work: deeper selected peer/AI/outreach research, an explicit comparable-snapshot diff, and owner acceptance of the business view. Google consent verification remains necessary before advertising connected-Google functionality. Any live billing rollout still requires separate approval.

## Release receipt

- Source: `c614ad2` on `codex/product-splash`.
- Production: [seogeogo.com/app/](https://seogeogo.com/app/), Netlify deploy `6b26d730b5520c2bf4a01d0d`. Functions were explicitly repackaged without the prior build cache so the report worker includes its new renderer, styles and embedded-font asset.
- 43 automated tests passed. Desktop/mobile fixture checks and the current-dashboard PDF button also passed against the deployed frontend. API report/evidence responses were mocked for that UI check; no new paid audit was started.
- Post-deploy public config confirms the canonical origin, sandbox mode and `liveBillingEnabled:false`.

## Direct public review link

### Collection / completion quality-of-life pass

New reports retain the compact streaming logos, with an actual-phase rail, recently observed source trail and a motion pause control. Completion has a research receipt modal and a persistent overview/toolbar entry. It can open once after an observed visible collection run, and can be reopened for the selected snapshot without changing evidence or consuming a credit.

The December 26 real F&F acceptance snapshot has **109 normalized data points, 25 pages, 22/23 successful planned calls, one failed call, seven identified provider APIs and 94 retained evidence records**. The provider breakdown excludes the two routed requests from the distinct-provider count, and the AI row reports returned answers separately from brand inclusion. Definitions and the failed source are inspectable; unresolved usage remains disclosed. Older public examples do not gain fabricated API-call or data-point totals. See [the interaction details](UI-SYSTEM.md#collection-and-completion-polish).

[Open the DistroPixel business-owner dashboard](https://seogeogo.com/app/report.html?sample=distropixel). No login is needed. This read-only example adapts only the deliberately published December 12 OG dataset; it does not publish a private customer job or use the deleted acceptance account. Source inspection shows those published fragments, with their hashes. Downloads are generated from that same public dataset. No fresh research or billing is triggered.

A fourth presentation test verifies source preservation and all twelve sections for the public adapter (44 tests total). The live account and guest authorization paths remain separate from the explicit public sample mode.
