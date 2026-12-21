# Device register from scratch

## Deliver a working device register

Track two projectors with a number, name and enabled state. An administrator can maintain and restore records. A viewer can only search. Begin with [an isolated project](../quick/prepare).

```bash
pnpm jim modules "member,supplier,order"
```

[![Projectors with different states](/images/guides/ledger-en.png)](/images/guides/ledger-en.png)

## Choose one implementation

|Path|Review|
|---|---|
|[Seven files by hand](../quick/manual)|Index, validation, service, routes, menu and Vue page|
|[Generator](../quick/generate)|Specification, diff, migration, fingerprint and edited files|
|[Assistant](../quick/assistant)|Read scope, write approval, evidence and test results|

Each path uses the same data. Complete [registration, migrations and plan grants](../quick/manual#install).

## Acceptance record

1. Add `DEV-002` enabled and `DEV-003` disabled. Reload, search by number and switch languages. Reject a duplicate.
2. Rename one device. Submit the old version from another tab and check for a conflict.
3. Soft-delete the second projector and restore it. Verify name, switch and row count.
4. Check viewer write denial. Use the same number in a second tenant and verify isolation in both directions.
5. Record both commits, migration, roles and sanitized results. [Add a location](../quick/extend) next.

## Run a checkout and return with two people

Use `DEV-300` from the register. In the exported development project, [generate](../quick/generate) a second module from `.agents/skills/jim-approval/references/access.json`, [register it](../quick/manual#install) and grant access to the test plan. The device and the request have separate versions.

1. Give the borrower list, detail, add, update and submit access to checkout requests, plus permission to start and view workflows. The custodian approves requests and updates the device location. Sign in as two different users.
2. Publish a business document workflow for `asset/access`. Assign the custodian and route rejections to the applicant. Enter the device number and name, state the purpose and submit. If no workflow is available, check its source and publication status.
3. The custodian opens the task in the approval workbench and returns it for clarification. Under the row’s additional actions, edit the purpose and resubmit. Check that the first submission still shows the original purpose. Approved requests are locked.
4. Submit a separate return request quoting the original request number. After checking the device and the handover, the custodian updates the [location](../quick/extend) to East Store using the current device version. Saving the old version again should produce a conflict.

The custodian checks the reference manually. The text field does not enforce inventory limits, prevent a second checkout or close the original request. Add server-side relationships and state checks if your business requires those guarantees.
