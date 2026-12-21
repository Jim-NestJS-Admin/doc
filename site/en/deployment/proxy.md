# Two upstreams and connection draining

## Minimal configuration

Keep the [default gateway](./docker) for one host. For two APIs copy `server/deploy/ha/upstream.conf` and `routes.conf` into a controlled directory. Replace private addresses, certificate paths and web root. Merge the relevant sections with existing security settings.

```nginx
http {
    include /etc/nginx/jim/upstream.conf;
    server {
        listen 443 ssl;
        server_name admin.example.org;
        ssl_certificate /etc/nginx/tls/fullchain.pem;
        ssl_certificate_key /etc/nginx/tls/privkey.pem;
        include /etc/nginx/jim/routes.conf;
        root /srv/jim/web;
        location / { try_files $uri $uri/ /index.html; }
    }
}
```

Run `nginx -t` first. Restrict API access to trusted proxies, set `TRUST_PROXY` to the actual hop count and retain the port in Host. Align upload limits.

## Retry policy

- `/health` allows 3 seconds for a 2-second volume probe. Pass an explicit 503 through so a shared storage fault does not mark both nodes disconnected.
- `/admin/session/profile` uses a 2-second read timeout and at most two upstream attempts for selected failures. Probe each node independently.
- Disable automatic replay for uploads, writes, OAuth, MCP and WSS. Their read timeout is 300 seconds. Clear Connection for ordinary requests and send upgrade only when requested. Reconcile a timed-out write by business key.

## Drain one node

Remove A from the pool, validate and reload, then allow existing requests to finish before stopping A. Check an existing session, files and consecutive MCP calls on B. Request a fresh WSS ticket and check revocation. Return A only after health and file checks pass. The proxy itself needs separate redundancy.
