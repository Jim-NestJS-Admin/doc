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

- **Compatible schema.** Restore the prior images, configuration and tag. Only after verifying compatibility, run `stack up --no-build --no-deps -d api web` to avoid replaying old migrations. Roll workers back with the APIs and restore replica counts.
- **Incompatible schema.** Restore the cold copies under a different project name with new volumes and ports. Match dependency versions and keys. Disable outbound delivery and reconcile writes and receipts since the backup before deciding to switch traffic.

Check login, session policy, file hashes, tenant grants, job uniqueness, realtime reconnection and logout. Record recovery time and missing writes. The Linux rehearsal in `server/test/compose-stack.sh` requires a disposable checkout.
