# Validation, transactions and concurrency

## Normalize a number before saving

Register `DeviceService` in the [device tutorial](../quick/manual). Keep length and type validation on the entity and add a service hook.

```ts
protected override async beforeAdd(data: Partial<DeviceEntity>) {
  if (data.deviceNo) data.deviceNo = data.deviceNo.trim().toUpperCase();
}
```

Apply the same rule to updates if numbers are editable. Retain the database uniqueness constraint. Use the transaction manager supplied to the hook for related records. Send external notifications after commit.

## Reproduce a concurrent edit

Open one device in two tabs. Save A, then submit B with its original `version` and ID. Check the conflict and the persisted name. Reload B and let the operator decide how to reconcile. Retrying silently with the latest version could overwrite the first edit.
