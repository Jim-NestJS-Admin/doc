# Deployment options and builds

## Select a deployment

|Environment|Path|Prepare|
|---|---|---|
|Existing Node, MySQL and Redis|[Single process](./runtime)|Supervisor, TLS, private storage and backups|
|Dedicated host|[Compose](./docker)|Pinned images, certificates and three volumes|
|Existing panel|[1Panel by path](./panel)|Unique project, directory, volumes and OpenResty|
|Separate scaling|[API and workers](./scale)|Shared files, queue, upstreams and incident owner|

## Verify on the build host

Record both revisions and install from lockfiles. Start in the directory containing both repositories.

```bash
cd server
pnpm build
pnpm jim deployment
cd ../admin
pnpm build
pnpm verify:production
pnpm smoke:production
```

`deployment` reports missing static configuration. Check real mounts, certificates, listeners and database accounts on the target host. Keep keys and environment files out of frontend output. A single-host installation needs neither NFS nor two upstreams.

## Prepare recovery

Record image digests, migration history, queue state and private file hashes. Prove [recovery](./rollback) in a separate directory. Schedule a write pause for incompatible changes.
