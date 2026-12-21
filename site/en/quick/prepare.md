# 5.1 Prepare a project

For a minimal export, follow [Create a project](../cli/create). This chapter uses optional modules to demonstrate development techniques.

## Start with a separate workspace

Start in a clean development checkout. Declare `NODE_ENV=development` in the local development configuration. A new checkout can preview a plan, but applying it requires an explicit development target. If refused, check both the process and project settings. Never override a production marker.

Give each device a number, a name and an enabled switch. Use two operators in one tenant to check visibility. Choose one of sections 5.2–5.4 per workspace. Use a fresh development database for each attempt.

Follow [local setup](../guide/start) and keep the two source trees side by side. Run these commands from their parent. Review the destination and module list before the last command. Keep Orders for the first exercise.

```bash
cd server
pnpm build
pnpm jim init ../lab --modules member,supplier,order --setup
pnpm jim init ../lab --modules member,supplier,order --setup --apply
```

## Establish a baseline

1. Read `lab/START.md`. Initialize Git and install dependencies in both new trees. Configure separate local ports, MySQL and Redis. From now on use the new copies of `server` and `admin`.
2. Run `pnpm bootstrap:local` in the new backend. Start both services, sign in to `default` and search the order example for `DEMO`. Compare the filter in the Network tab with the response fields `list` and `total`.
3. Make [a small change](../guide/first-change). Save a local baseline in each repository, excluding environment files, logs and dependencies. Stop watch mode before adding files.

## Choose a path

[Build by hand](./manual) to understand the files, [generate](./generate) from a specification, or [ask an assistant](./assistant) to review the plan. Every path ends with the same menu, role and database checks.
