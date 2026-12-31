# StrengthVerify security

## Reporting a concern

Use GitHub private vulnerability reporting if available. Otherwise, contact the repository owner privately. Do not post passwords, access tokens, personal details, health information or suspicious attachments in an issue.

## Release checks

Keep database credentials, backups and private records outside this public repository. Serve only the built site and its public resources. Leave file uploads disabled for enquiries.

Run the following checks before publishing, from a clean checkout with Node.js, npm and ClamAV installed. Update the ClamAV signature database with FreshClam first.

```sh
clamscan --recursive --infected --exclude-dir='^\./\.git$' .
cd source
npm audit --ignore-scripts --audit-level=moderate
npm ci --ignore-scripts
npm run build
node verify.mjs
```

If a check fails, investigate before merging. Treat a scanner error as an incomplete scan. If a release contains an unexpected file, restore a reviewed revision and investigate the change history. Revoke exposed credentials immediately.

Use passkeys or two-factor authentication for maintainers. Require the security check on protected branches when available. A workflow alone does not block publication.
