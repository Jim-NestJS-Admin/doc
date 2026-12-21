# Storage failure and data failover

## Check shared storage

On each application host verify the actual mount and `SHARED_VOLUME_ID`. Adapt these paths and ports. Check the container mount for `SHARED_FILE_ROOT` too.

```bash
findmnt -T /mnt/jfiles
cat /mnt/jfiles/.jim-volume
curl --max-time 5 -i http://127.0.0.1:3000/health
```

Drain a node with a mismatched marker. Never fall back to a host directory. Reading the marker itself can block on a hard NFS mount. The application waits two seconds for a probe and fails subsequent checks quickly until the pending probe finishes. Kernel I/O and writes already in progress can last longer. After recovery compare the same file's hash, byte count and quota from both nodes.

### Check cached reads and requests in flight

With `SHARED_VOLUME_ID` set, `LocalBlobStore` also looks up a fresh name to reduce the chance of cached NFS entries hiding an outage. The probe writes no file. Read an existing attachment, stop storage in a disposable lab, then check health, upload and download separately. A timed-out write may finish after recovery. Check its original key, metadata, object and quota before any retry.

### Rejoin the former primary

Keep the old volumes isolated and read-only. In a drill, an independently modified snapshot reused a server UUID and transaction numbers. The marker differed even though `GTID_SUBSET` returned 1. Compare business keys, contents, acknowledgement times and attachment hashes as well as counts.

Keep divergent copies isolated. Seed a read-only replica from the approved writer. After catch-up, add a synthetic marker and check MySQL, Redis, revoked sessions and job attempts. Before failback, pause writes and consumers, fence the active writer and promote just one node. Test a fresh ticket and WSS reconnection at both gateways. Record whether clients had to change endpoints manually.

See [MySQL GTID auto-positioning](https://dev.mysql.com/doc/refman/8.4/en/replication-gtids-auto-positioning.html) and [Redis replication](https://redis.io/docs/latest/operate/oss_and_stack/management/replication/).

## Loss of a primary

1. Pause new writes and consumers. Record committed documents, task keys, MySQL GTIDs and Redis offsets. Keep replicas read-only during partitions.
2. Fence the old primary through independent controls and prevent automatic re-entry after restart. A failed ping alone is insufficient.
3. Check replication threads, applied transactions, sessions and jobs. When committed data is missing or exclusive write access is uncertain, stay paused and [recover in isolation](./rollback).
4. After operational approval promote one replica. Verify one API before gradually restoring consumers. Repeat the original idempotency key and confirm a single result.
5. Bring the former primary back on an isolated network, reconcile differences and resynchronize as a read-only replica before reuse.

Two APIs still depend on storage, database arbitration and an ingress. Asynchronous replication can lag. Automatic elections need a separate design for quorum, fencing, client discovery and recovery.

### Separate upstream failure from an unavailable gateway

Sign in and observe the ticket request and WebSocket `ready` message in the network panel. Disconnect one API, then separately stop the gateway. Record the close, ticket renewal and recovery times. The client requests a fresh one-time ticket on the same origin. After 10 seconds without `ready`, it closes the socket. When reconnection is enabled, the first delay is about 3–4 seconds and grows on subsequent attempts. Never save tickets or replay business writes.

Repeat with a revoked account. The old page should sign out and its token must no longer obtain a ticket. If the origin stays unreachable, restore it or switch traffic at the gateway.
