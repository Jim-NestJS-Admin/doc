# Multiple instances

Start with one `all` process. Split API and workers when background load affects HTTP or APIs need independent replacement. This procedure assumes one host with shared volumes.

## Switch from one process

Complete [single-host setup](../deployment/docker), rotate credentials and back up. Drain traffic and check for active writes in a maintenance window. Set `JIM_ROLE=api` and `JIM_MODE=upgrade` in `deploy/stack/.env`.

```bash
stack --profile split up --no-build -d --wait --wait-timeout 240 --scale api=2 --scale worker=2
stack --profile split ps
stack --profile split logs --tail=30 worker
```

Both roles share one image. Only API serves HTTP. The gateway resolves replicas through Docker DNS. Allow DNS caches to expire before testing reconnects. Workers expose no probe port. Check completed jobs, duplicates and backlog.

## Verify failover

In a disposable project, stop the consumers and submit the same idempotency key twice. Verify a single queued record and restore one Worker. Pause a claimed health check in the test container and terminate that container. Check attempts and final state after the lease expires. BullMQ checks stalled work every 10 seconds. Recovery also depends on execution leases and scheduling. Interrupt one API and one Worker separately and retest sessions, attachments and realtime connections. Run `server/test/compose-stack.sh` only in a disposable checkout.

## Return to one process

Pause traffic and allow jobs to finish. Set `JIM_ROLE` back to `all` and explicitly scale workers to zero.

```bash
stack --profile split up --no-build -d --wait --scale api=1 --scale worker=0
```

Across hosts, test byte integrity, tenant isolation, partitions and service failover on real shared storage. Identical volume names do not imply shared data. See [runtime diagnostics](../deployment/runtime).
