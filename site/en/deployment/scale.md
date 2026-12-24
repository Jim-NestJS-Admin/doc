# Distributed deployment and multiple instances

**When API capacity limits order traffic, add API instances.** To release order code separately, use [independent module deployment](../modules/order-service). You can combine both.

| Goal | Action | Check |
| --- | --- | --- |
| Start on one machine | Keep `all` in [single-host setup](./docker) | Sign in, upload a file and run a job |
| Separate work on one host | [Run two APIs and two workers](#split) | Four application containers and one result per job |
| Share traffic across hosts | [Run the same build on A and B](#nodes) | Drain A and read an order and attachment on B with the original session |
| Restore a single process | [Scale down](#single) | One API and zero standalone workers |

APIs handle requests. Workers consume background jobs without exposing an HTTP port. An independent order service handles order operations. Adding workers leaves the order module in place.

Use [two upstreams](./proxy) for independent API nodes. Follow [storage and data failover](./failover) for a shared-volume fault or uncertain replication. Test [recovery](./rollback) before cutover.

Start with one `all` process. Split API and workers when background load affects HTTP or APIs need independent replacement. This procedure assumes one host with shared volumes.

<span id="split"></span>

## Switch from one process

Complete [single-host setup](../deployment/docker), rotate credentials and back up. Drain traffic and check for active writes in a maintenance window. Set `JIM_ROLE=api` and `JIM_MODE=upgrade` in `deploy/stack/.env`.

Run in Bash from `server` with existing images, project name, version, database and volumes. Resolve any configuration errors before starting.

```bash
stack() { docker compose --env-file deploy/stack/.env -f deploy/stack/docker-compose.yml "$@"; }
stack --profile split config --quiet
stack --profile split up --no-build -d --wait --wait-timeout 240 --scale api=2 --scale worker=2
stack --profile split ps
stack --profile split logs --tail=30 worker
```

Both roles share one image. Only API serves HTTP. The gateway resolves replicas through Docker DNS. Allow DNS caches to expire before testing reconnects. Workers expose no probe port. Check completed jobs, duplicates and backlog.

### Check the result

```bash
stack --profile split ps --status running -q api | wc -l
stack --profile split ps --status running -q worker | wc -l
stack --profile split ps -a migrate
```

Expect **2** on each of the first two lines and exit code 0 for the migration container. Sign in, read a test order from two pages and submit one test job. Verify one business result. Check worker logs and Redis for pending jobs. For 502 errors check API health and gateway DNS.

## Verify failover

In a disposable project, stop the consumers and submit the same idempotency key twice. Verify a single queued record and restore one Worker. Pause a claimed health check in the test container and terminate that container. Check attempts and final state after the lease expires. BullMQ checks stalled work every 10 seconds. Recovery also depends on execution leases and scheduling. Interrupt one API and one Worker separately and retest sessions, attachments and realtime connections. Run `server/test/compose-stack.sh` only in a disposable checkout.

<span id="nodes"></span>

## Run a cross-host drill

The earlier `--scale` command adds containers on one Docker host. The separate drill used three Linux VMs. One hosted the gateway and dependencies. The other two each ran one API and one worker. All VMs shared one physical machine and one NFS server.

### Start both hosts

For a direct Node setup on Linux, use the same build on both hosts and private configuration files at the same path. Run migrations once. Let a process manager maintain separate API and worker processes.

| Setting | Both hosts |
| --- | --- |
| `NODE_ENV`, `PORT` | `production` and API port 3000 in this example |
| `DB_HOST`, `REDIS_HOST` | Same private dependencies, runtime credentials and Redis prefix |
| `AUTH_ADMIN_ORIGINS`, `TRUST_PROXY` | Same HTTPS origin and actual proxy hop count |
| `SHARED_FILE_ROOT`, `SHARED_VOLUME_ID` | Absolute shared mount path and the ID in the volume marker |

Before starting, prepare storage and shared settings as described below. Run these two processes from `server` on each host. Use `JIM_ROLE` with Compose and `APP_ROLE` with Node.

```bash
APP_ROLE=api node --env-file=/etc/jim/runtime.env dist/main.js
```

```bash
APP_ROLE=worker node --env-file=/etc/jim/runtime.env dist/main.js
```

From the trusted gateway, substitute your internal hostnames and check both responses before configuring [two upstreams](./proxy). Register only the APIs.

```bash
curl -fsS http://api-a.internal:3000/health
curl -fsS http://api-b.internal:3000/health
```

**When orders run independently**, configure `JIM_MODULES_CONFIG` on every API. The address `127.0.0.1` on A reaches A only. To share remote order processes use a [protected internal HTTPS endpoint](../modules/order-service#release). Issue a request through each API and verify its version separately. Restart each host after configuration changes.

### Storage and failover checks

1. Mount the same restricted NFSv4 directory on both application hosts and map it to `SHARED_FILE_ROOT` inside each container. Put a non-secret identifier such as `private-01` in a regular file named `.jim-volume` at its root. Set `SHARED_VOLUME_ID=private-01` for both roles. Confirm sharing by comparing file bytes across hosts.
2. Keep dependencies on a private network. Use the same database, protected Redis, authentication keys and public origins. Run migrations once. Upload on A and download on B, then test quota contention, cross-node tickets and logout. Allow each node to reconcile new realtime settings before issuing tickets.
3. Partition one application host and check sessions and downloads on its peer. In a disposable environment, power off the VM that claimed a synthetic job. Check attempts, final record count and idempotent replay. Record actual timestamps separately from probe intervals.
4. A mismatched volume identifier must return 503 for file operations and health. NFS attribute caches can delay outage detection. Monitor the mount separately and drain unhealthy hosts. Verify file contents again before returning traffic.

### Proxy connections and retries

For a named upstream with connection reuse, clear Connection for regular HTTP and send upgrade only for WebSockets. Put the map in the http block and the proxy directives in the location. Forcing close on a named Nginx 1.30.9 upstream produced intermittent 400 responses on consecutive MCP calls. The default variable-based single-host proxy did not reproduce the issue.

```nginx
map $http_upgrade $upstream_connection {
    default upgrade;
    ''      '';
}
```

```nginx
proxy_http_version 1.1;
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection $upstream_connection;
proxy_buffering off;
```

Set timeouts per endpoint. Short requests passed the partition retest with a one-second connect timeout and two-second read timeout on the test network. Set separate budgets for uploads, streaming MCP and WebSockets. Keep automatic retries off for non-idempotent writes.

### Switch stateful dependencies

Pause writes, wait for active jobs and fence the old primary. Check MySQL replication threads and executed GTIDs, then Redis link state, offsets and a confirmed marker. Stop the old primary and prevent it from resuming writes before promoting the replica and reconnecting both roles. Verify old sessions, attachments, new writes, replay and logout. Keep writes paused if replication is incomplete or both sides might accept writes. This was a manual handover. Automatic elections, separate sites and storage failover need independent drills.

<span id="single"></span>

## Return to one process

For single-host Compose, reuse the `stack` function above. Pause traffic and allow jobs to finish. Set `JIM_ROLE` back to `all` and explicitly scale workers to zero.

```bash
stack --profile split up --no-build -d --wait --scale api=1 --scale worker=0
stack --profile split ps
```

Across hosts, test byte integrity, tenant isolation, partitions and service failover on real shared storage. Identical volume names do not imply shared data. See [runtime diagnostics](../deployment/runtime).

## When to split services {#choose-mode}

Start with `all`. Measure latency, queue delay and memory consumption on synthetic data. Change one variable and rerun the same workload.

| Problem | Exercise | Pass condition |
| --- | --- | --- |
| Background jobs slow down pages | Split API and Worker as above | Pages remain usable and a duplicate submission has one effect |
| Rotate an API build | Add a second [upstream](./proxy) and drain one | Sessions and files work, realtime clients reconnect |
| Lose a whole host | Follow [failover](./failover) on independent hosts | Record recovery time, lost acknowledged writes and manual steps |
| Upgrade orders independently | [Deploy the business module separately](../modules/order-service) | Share MySQL and Redis. Reconcile uncertain writes with the original key. |
| Separate number previews | [Deploy a calculation service](../modules/service#custom) | Restart the host and verify the result and call count. |

Extra processes cannot survive loss of their shared host. Existing VM exercises covered shared NFS and a controlled manual promotion with writes paused. Test abrupt storage, gateway and database loss and fencing of the former primary before claiming physical redundancy. Define data ownership, service authentication, timeouts, idempotent retries and compensation before extracting a service.
