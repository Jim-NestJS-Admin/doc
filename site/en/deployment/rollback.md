# Upgrade, backup and rollback

Prove recovery before upgrading. Record both commits, immutable image tags and digests, the Compose project name, deployment settings and migration history. Protect keys separately in encrypted storage.

## Capture a recoverable copy

Use the `stack` function from [single-host setup](../deployment/docker). Block writes, drain jobs and stop the application including workers. Check available space and restrict access to backups.

```bash
umask 077
stack --profile split stop web api worker
mkdir -p deploy/stack/backups
stack exec -T mysql sh -ec 'MYSQL_PWD="$MYSQL_PASSWORD" mysqldump --single-transaction --no-tablespaces --set-gtid-purged=OFF -ujim_app jim_admin' > deploy/stack/backups/database.sql
stack stop redis mysql
```

Also take consistent cold copies of the database, queue and private file volumes. Confirm the mounts with `stack config --volumes` and container inspection. Hash the archives and transfer them to a separate controlled host. Record MySQL and Redis versions. Keep old images, keys and original volumes.

## Upgrading from a shared database user

Only for existing bundled MySQL volumes using `jim_app` for both roles. Take the backup with the old configuration first. Switch to the new Compose file, keep existing credentials and add a distinct `RUNTIME_DB_PASSWORD` to the protected environment file. Use 32 random bytes encoded as hex. Skip this step for new volumes.

```bash
stack up --no-build -d --wait mysql
stack exec -T mysql bash /docker-entrypoint-initdb.d/20-jim-runtime.sh
stack exec -T mysql sh -ec 'MYSQL_PWD="$RUNTIME_DB_PASSWORD" mysql -ujim_runtime jim_admin -e "SHOW GRANTS"'
```

The init script does not run automatically on existing data. If the account already exists, check its grants and password before continuing. Do not delete the volume or use root for the application. Have the database administrator provision equivalent grants for external MySQL.

## Switch versions

Test both application versions against an upgraded copy. Set `JIM_MODE=upgrade` and choose an unused `JIM_VERSION`.

```bash
stack config --quiet
stack build api web
stack up --no-build -d --wait --wait-timeout 240
stack ps -a
```

Keep traffic closed on failure. Inspect applied history and physical columns. Stop on partial DDL, unknown history or incompatible changes. Replicas must not migrate independently.

## Choose a recovery path

### Reconcile changes after the backup

Use synthetic records in an isolated copy. Pause consumers and outbound delivery. Save the checkpoint time, release and checksums for MySQL, Redis and private files.

|Evidence|At backup|After another write|Restored copy|
|---|---|---|---|
|Attachments|1 file, 67 bytes|2 files, 134 bytes|1 file with the original hash|
|Health jobs|1 success|2 successes|1 success, one attempt|
|Redis test marker|`before`|`after`|`before`|

This drill recovered the checkpoint. The second write still needed reconciliation. Compare tenant IDs, record IDs, idempotency keys and file hashes against the source's confirmed operations. List missing, orphaned, duplicate and uncertain outcomes separately. Preserve the original volumes and hold traffic and retries until the owner resolves unexplained differences.

- **Compatible schema.** Restore the prior images, configuration and tag. Only after verifying compatibility, run `stack up --no-build --no-deps -d api web` to avoid replaying old migrations. Roll workers back with the APIs and restore replica counts.
- **Incompatible schema.** Restore the cold copies under a different project name with new volumes and ports. Match dependency versions and keys. Disable outbound delivery and reconcile writes and receipts since the backup before deciding to switch traffic.

Check login, session policy, file hashes, tenant grants, job uniqueness, realtime reconnection and logout. Record recovery time and missing writes. The Linux rehearsal in `server/test/compose-stack.sh` requires a disposable checkout.
