# Create a project

Choose the enabled business modules before you export a standalone project. This example includes files, members and suppliers. Members require CMS, so the preview should add `cms`.

## Preview the plan

Check out server and admin side by side. Follow [local setup](../guide/start) to install dependencies and run these commands in server.

```bash
pnpm build
pnpm jim modules "member,supplier"
pnpm jim init ../my-erp --modules "member,supplier" --setup
```

Inspect the target, selected modules, dependency order and source state. The destination must be new and outside both repositories. Expect `created: false`. Omitting `--modules` keeps files enabled.

## Create and verify

Proceed only with committed sources and the intended target.

```bash
pnpm jim init ../my-erp --modules "member,supplier" --setup --apply
cd ../my-erp
```

Open `START.md`, check `jim-project.json`, then build and run `pnpm jim doctor` as directed. The export includes source code and shared migrations. The profile controls activation. Git history and original credentials stay behind. Generated local settings are for development only.

For an existing project, follow the [module lifecycle](../modules/lifecycle) instead of overwriting its directory.
