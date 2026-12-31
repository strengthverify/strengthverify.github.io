# StrengthVerify PostgreSQL preparation

This directory contains a migration and local tests. No hosted database, login, patient record or connection string is included. The GitHub Pages demo remains local. Keep production credentials and all real records out of this public repository.

## Test in isolation

Run these commands from the database directory with Node.js 22. The test starts an in-memory PostgreSQL engine with fictional records and makes no connection to a hosted database.

```sh
npm ci --ignore-scripts
npm audit
node check.mjs
```

## Future managed deployment

1. Create a separate empty PostgreSQL project in the approved region. Use a staging database first. Enable MFA for the management account. Confirm backup retention and test restoration.
2. Keep the sv_private schema outside exposed Data API schemas. Apply 001_strengthverify.sql once with a migration owner permitted to create roles. Review inherited privileges and default grants on the provider before creating application identities.
3. Give each server process only the role it needs. Never use an owner or a role that bypasses row security for normal requests. Store connection credentials in server-side secret storage. Require verified TLS and restrict network access where supported.
4. Keep anonymous browsers away from PostgreSQL. A server endpoint must validate lengths, reject attachments and medical data, enforce rate limits, verify explicit consent and supply the approved notice version and expiry timestamp. The intake role can insert only. Return a generic acknowledgement without reading the enquiry back.
5. Protect inbox, editor and publisher endpoints with authenticated staff sessions, MFA and separate permissions. Log staff actions without recording message bodies. Render title and body as plain text. The reader role may fetch only published revisions. An editor can append revisions and a publisher can change the publication pointer or remove it.
6. Confirm the retention period and privacy notice before collecting real enquiries. Schedule a daily deletion task under sv_retention using the statement below. Its row policy limits deletion to expired records. Monitor failures. Expired records disappear from inbox queries before deletion. Backup expiry is a separate setting.

```sql
DELETE FROM sv_private.enquiries WHERE delete_after <= now();
```

Run this statement only as sv_retention. No deletion job is scheduled by this migration.

Verify access using actual non-owner staging identities and fictional test data before connecting a form. No patient information, file uploads or payment data belong in this schema.
