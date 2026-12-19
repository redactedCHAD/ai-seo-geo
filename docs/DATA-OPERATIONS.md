# Research recovery and deletion

## Verified application recovery

The December 19, 2026 drill exported 20 application tables (4,197 rows), identity references and 666 private objects. It encrypted the compressed bundle with Node's AES-256-GCM, reopened it from disk, applied the saved migrations to an isolated PGlite instance, restored and compared every application row, and verified all object hashes and report manifests. Eleven report artifacts were recovered. Browser checks rendered guest, hosted and operator-import reports, each with 44 section headings.

Private evidence: `.local/backups/*.sggb.drill.json` and `browser-restore-result.json`. Neither the bundle, key, restored private reports nor screenshots enters `publish/` or Git.

This is **application-level recovery**. It does not back up or prove recovery of Supabase Auth passwords, sessions, platform configuration, infrastructure, provider credentials or Stripe. Store infrastructure configuration and secrets through separate recovery procedures. Users would need a reviewed identity-recovery process after a complete loss of the hosted project. Do not advertise measured platform RPO/RTO from this drill.

```powershell
node --env-file=.env ops/backup-drill.mjs
```

The capture refuses queued/running jobs and compares application rows again after copying objects; it accepts no snapshot if the rows changed. This provides a quiescent application export, not a database-wide transactional PITR snapshot. Private objects are read in bounded batches. The current local size limit is 512 MiB. Encrypted backup files need an off-device copy and a separately stored recovery key before they count as disaster recovery. Keep credentials out of backup receipts. The backup key is `.local/backups/recovery-key`; protect it and keep a separate secure copy. A key on the same disk is not off-site recovery.

## Customer research deletion

The profile screen supports a request to delete saved research after a 24-hour cancellation window. It removes reports, every snapshot, provider evidence, uploads, report-linked observations, plans, legacy report outputs and customer-scoped error archives. It preserves sign-in identity, profile, Google connection state and billing/credit records; this is **not account closure**. Owner accounts are protected. Active subscriptions must be cancelled and their entitlement period ended first; active research must finish.

Requests are owner scoped and idempotent. Queued/processing/failed deletion blocks new research and uploads at the server and queue RPC. A queued request can be cancelled before processing begins. A fenced background worker removes private objects first and database rows second. Partial Storage failure retains the request for a bounded retry, with an owner-console alert. A stuck `running` request needs an operator to confirm the background execution ended before resetting it; never start concurrent deletion workers for one request. Support/security audit records remain for operations. Backup copies are not edited in place; they age out separately and must not be used to republish deleted research.

The scheduled dispatcher checks hourly at minute 15 and dispatches a background worker only when eligible requests exist. Actual processing requires both `CUSTOMER_DATA_DELETION_ENABLED=true` and `BACKUP_RESTORE_VERIFIED=true`. The owner console displays request state and failures. Tests cover owner isolation, cancellation, protected owner access, subscription blockers, intake freeze and deletion fencing without deleting real customer data.

Before enabling processing, confirm the recovery receipt and browser checks, run an isolated Storage failure/retry test, and set the flags on the correct Netlify project. An HTTP 202 from the background dispatcher is only acceptance, not completed deletion. Inspect the database request and verify scoped object removal.

## Remaining platform operations

- Automated off-device backups and a separately recoverable key; backup failure alerts and capacity limits.
- A managed Auth/project restoration drill and measured RPO/RTO if those are to be promised.
- Account closure, Google credential revocation and financial-record retention are separate from saved-research deletion.
- A documented backup expiry policy and deletion-tombstone reconciliation before any production restore.

Keep live billing off until ordinary-customer acceptance and the owner's explicit launch approval.
