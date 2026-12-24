# 5.1 Prepare a project

**Already signed in locally?** If this is an isolated training project without `asset/device`, save your changes in both repositories, stop the dev servers with `Ctrl+C` and choose one path.

## Choose a path {#paths}

<span id="choose-a-path"></span>

- **[AI development →](./assistant)** Ask your Agent for a plan and preview the code.
- [Code generator →](./generate) Define fields and generate the API and page.
- [By hand →](./manual) Write the entity, API and page yourself.

Each path builds a searchable device register with an enabled switch. Use the checklist below when you finish.

New here? [Sign in locally first](../guide/start).

::: details Want to try another path? Create a separate practice project

Stop the original dev servers to free ports 3000 and 8851. Check that both repositories are clean and the server uses `NODE_ENV=development`. From their parent, run the first three lines. Check the module list and confirm that `lab` does not exist before running the last line.

```bash
cd server
pnpm build
pnpm jim init ../lab --modules member,supplier,order --setup
pnpm jim init ../lab --modules member,supplier,order --setup --apply
```

From the original `server` directory, switch to the new project and install dependencies.

```bash
cd ../lab
git -C server init
git -C admin init
pnpm --dir admin install --frozen-lockfile
cd server
pnpm install --frozen-lockfile
pnpm build
```

Set `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `REDIS_PORT` and `REDIS_PASSWORD` in the new `server/.env` for separate local MySQL and Redis instances. Keep the generated secrets.

Make an initial Git commit in each new repository. Review the file list first and exclude local configuration, logs and dependencies.

Confirm that `jim_admin_local` is empty on the new instance. Run `pnpm jim doctor --live`. Run `pnpm bootstrap:local` once only after `mysql`, `redis` and `bootstrap.credentials` pass.

Run `pnpm start:dev` in the new `server` and `pnpm dev` separately in `admin`. [Sign in locally](http://127.0.0.1:8851) with tenant `default`, account `admin` and `BOOTSTRAP_PASSWORD` from the new `server/.env`. Stop both dev servers and choose a path above.
:::

## Shared acceptance checks {#verify}

After [registration and grants](./manual#install), sign in to your test tenant. Keep a record of the chosen path, build revision, expected and observed results. Use synthetic data.

| Try | Expected |
| --- | --- |
| Add `DEV-002` with the default switch and `DEV-003` switched off | Search by number and name, rename the second device, reload and check it stays off |
| Reuse `DEV-002` in the same tenant and in another authorized test tenant | Duplicate rejected locally. The other tenant can create its own record and cannot read the first |
| Delete and restore `DEV-003` | Recycle bin contains the deleted version. Restore preserves the name and state |
| Switch to a role with page and detail permissions only | No edit action. An authorized negative test of the update API must be denied |
| Check the English and Chinese UI at desktop and phone widths | Search, forms and row actions work. Register translations for custom labels separately |

### Disable and restore the example

In `server` run the following preview. Check the exact key and any dependencies first.

```bash
pnpm jim discover
pnpm jim sync --module asset/device --state disabled
```

Only in the training copy, after approval, append `--apply DIGEST` to the second command, replacing `DIGEST` with the preview digest. Rebuild and restart both projects. Verify the menu is gone, the action is unavailable and core settings still open. Repeat with `enabled` and a fresh digest, check grants and confirm `DEV-002` survives. Disabling retains data. See [module lifecycle](../modules/lifecycle).
