# Stock transfers and compensation

## Design a transfer

Consider moving three samples between two warehouses. This planning example models step IDs and business keys. Connect the actions to your own stock services.

```json
[
  {"step":"out","key":"TR-003:out","quantity":3},
  {"step":"in","key":"TR-003:in","quantity":3}
]
```

## Choose a commit boundary

For one database use one transaction. Inject a failure on receipt and confirm both balances remain unchanged. Across systems persist each step's run ID, quantity and acknowledgement.

|Observation|Action|
|---|---|
|Dispatch confirmed, receipt failed|Retry receipt or approve a single compensating action|
|Receipt timed out with unknown status|Pause and look up the original business key before compensating|
|Both steps succeeded, notification failed|Retry the notification alone and reconcile stock totals|

Record the first failure and recovery in [monitoring](./recovery). Reusing the same key should leave stock unchanged.
