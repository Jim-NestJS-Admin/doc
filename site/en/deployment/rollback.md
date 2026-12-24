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

## Upgrade from v1.0.0 to v1.1.0 {#v110}

Finish or cancel in-flight uploads first. The upgrade procedure above applies the following migrations. Use one migration process per database and check both the migration history and the resulting schema.

| Migration | Result | Rollback guard |
| --- | --- | --- |
| `FileOfficeMime1814906215554` | Widens `file_asset.mime` to `varchar(128)` | Values longer than 64 characters prevent narrowing. Keep the wider column and test the old application against it |
| `FileUploadPolicy1814906215555` | Creates `file_upload_policy` | Any row prevents dropping the table. Back up and migrate policies first. Never erase records to force a rollback |

Before directing traffic to the new version, check an isolated copy.

1. Sign in with a password and check menus and roles. Use [`pnpm menus:local`](./runtime) only on a dedicated local development database. Confirm the old built-in AI menu is gone and existing records remain.
2. Verify [third-party sign-in](../integration/integrations#social-login) status and account links. Keep the original encryption settings and keys.
3. Download an existing attachment and compare its digest. Use a synthetic file to test pause, resume and authorized download. Replicas must share the private staging directory for [resumable uploads](../system/files#resume).
4. Before enabling plugins, check [publisher trust](../modules/plugins#trust), platform permissions and backup coverage. Online plugin rollback switches definitions. It preserves committed writes and cannot restore the host.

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

### Locate differences with redacted inventories

Pause writes and collect both inventories for the same tenant and storage scope in isolation. Inventory the database and storage independently, using matching anonymous object IDs. Save this minimal example as `manifest.json`. In a development copy, run `pnpm jim reconcile manifest.json` from `server`.

```json
{"expected":{"complete":true,"scope":"tenantA","migrations":["m1"],"files":[],"objects":[],"usedBytes":0,"tasks":[],"markers":["b1"]},
 "actual":{"complete":true,"scope":"tenantA","migrations":["m1"],"files":[],"objects":[],"usedBytes":0,"tasks":[],"markers":["b1"]}}
```

- Use the approved baseline for `expected` and the restored copy for `actual`. Set `complete` only after a full inventory. Match `scope` across both sides. List migrations in execution order. Use business markers that distinguish different writes.
- Each database row in `files` and each stored object in `objects` needs an `id`, integer `bytes` and a lowercase 64-digit hexadecimal `sha256`. Enter the metered bytes as `usedBytes`. Each task has an `id`, `status` and integer `attempts`. Use 1–64 ASCII letters, digits, underscores or hyphens for IDs and status values.
- Include at least one migration and one marker. Limits are 2,000 migrations and 5,000 entries per other array. For larger inventories, define independently accounted scopes. Never truncate the inputs.
- Change `actual.markers` to `["b2"]` and repeat. Expect one missing and one extra marker. The report shows up to 50 findings and a full `total`. Rows start at 1. Look up missing entries in the baseline or file list. Row 0 denotes an aggregate check.

`match` applies only to the inputs. Stop on `different` or `insufficient`. The tool never connects to a database, deletes orphaned files or replays tasks. Keep the source volumes and investigate pending writes and business receipts.
