# Database backup and recovery

Staging only. Do not store database dumps, connection strings or encryption keys in GitHub, including Actions artifacts.

## Backup procedure
Use a trusted private backup host with PostgreSQL 17 client tools, a dedicated approved backup identity, verified TLS (sslmode=verify-full with provider CA), and an encrypted private destination. Supply credentials through the host secret manager. Run pg_dump in custom format for the sv_private schema and required application functions; separately preserve reviewed migrations and role definitions. Encrypt the dump with an independently managed encryption key before transferring it to private storage. Record checksum, timestamp and success without logging credentials or data. Schedule daily, alert on failures, and use a provisional seven-day staging retention period subject to approval.

## Restore drill
Restore into a separate isolated PostgreSQL 17 environment, never over the live project. Recreate required roles from reviewed migrations or role definitions before restoring objects. Verify checksums, row counts, RLS, grants, function execution permissions, and rate-limiter behavior with fictional data. Record recovery duration and any failures. Delete test data and temporary decrypted files securely. Do not claim recovery readiness until an actual encrypted backup and restore have succeeded.

## Status
This is a runbook, not an enabled backup service. A private backup destination, dedicated identity, encryption key management, scheduler and restore environment must still be configured. No paid upgrade is authorized.
