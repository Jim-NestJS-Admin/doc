# Restart and fix startup errors

## Restart an initialized project

Start the original MySQL and Redis instances. Verify ports and data paths. Use two terminals, both starting in the workspace root.

```bash
cd server
pnpm start:dev
# second terminal
cd admin
pnpm dev
```

Check `/health` before opening the URL printed by the frontend. Verify the tenant and existing test data.

## Diagnose by symptom

|Symptom|First checks|
|---|---|
|Backend exits|Port conflicts, database identity, schema and Redis health|
|Login fails|Request URL, origin, tenant and captcha in Network|
|Missing table during preview|Local database selection, initialization and migration history|
|New page returns 404|[Check grants](../permission/checks) before changing data or roles|

After dependency changes use `pnpm install --frozen-lockfile` in the affected directory. Save the first sanitized error before changing settings.
