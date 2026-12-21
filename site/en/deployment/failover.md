# Storage failure and data failover

## Check shared storage

On each application host verify the actual mount and `SHARED_VOLUME_ID`. Adapt these paths and ports. Check the container mount for `SHARED_FILE_ROOT` too.

```bash
findmnt -T /mnt/jfiles
cat /mnt/jfiles/.jim-volume
curl --max-time 5 -i http://127.0.0.1:3000/health
```

Drain a node with a mismatched marker. Never fall back to a host directory. Reading the marker itself can block on a hard NFS mount. The application waits two seconds for a probe and fails subsequent checks quickly until the pending probe finishes. Kernel I/O and writes already in progress can last longer. After recovery compare the same file's hash, byte count and quota from both nodes.

## Loss of a primary

1. Pause new writes and consumers. Record committed documents, task keys, MySQL GTIDs and Redis offsets. Keep replicas read-only during partitions.
2. Fence the old primary through independent controls and prevent automatic re-entry after restart. A failed ping alone is insufficient.
3. Check replication threads, applied transactions, sessions and jobs. When committed data is missing or exclusive write access is uncertain, stay paused and [recover in isolation](./rollback).
4. After operational approval promote one replica. Verify one API before gradually restoring consumers. Repeat the original idempotency key and confirm a single result.
5. Bring the former primary back on an isolated network, reconcile differences and resynchronize as a read-only replica before reuse.

Two APIs still depend on storage, database arbitration and an ingress. Asynchronous replication can lag. Automatic elections need a separate design for quorum, fencing, client discovery and recovery.
