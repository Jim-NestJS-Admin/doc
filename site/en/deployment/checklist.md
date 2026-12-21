# Release checklist

## Before routing traffic

- [ ] Record revisions, image digests, migrations and compatibility. Check whether old pages work with the new API.
- [ ] Verify origins, TLS, trusted proxies and private paths. Disable development tools and restrict runtime database grants.
- [ ] Check volume ownership and ports. Back up the database, queue, files and keys. Restore separately and verify attachments.
- [ ] The first command applies to the panel path. Run the second for every deployment after replacing the domain.

```bash
node deploy/stack/panel.mjs --status
curl --fail --show-error https://admin.example.org/health
```

## After cutover

- [ ] Check menus, detail reads and write denials as a regular user. Switch organizations and reload.
- [ ] Test an existing session, private files, queues, live connections and revocation. Record failures, P95, P99, backlog and recovery.
- [ ] Stop on duplicates, missing committed data, unclear ownership or unauthorized access. Choose an image rollback or [isolated restore](./rollback).
- [ ] Retire test resources and credentials. Keep sanitized results and the on-call contact.
