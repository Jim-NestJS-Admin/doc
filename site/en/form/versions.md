# Rules, versions and history

## Show a reason only when needed

Create a test inspection in [form design](./forms). Add a result choice and a reason text field with stable keys `result` and `reason`. Make the reason visible for an abnormal result. Preview an abnormal result, type a reason and switch back. Check how hidden values are handled at submission.

## Compare versions

1. Save version one, select it in a test workflow and publish. Submit one abnormal result.
2. Improve the reason prompt and save a new form version. Select that version in the workflow and republish.
3. Compare applications. The old one should keep its snapshot and the new one should use the updated prompt. If a field changes type, introduce a new key and plan historical reads.

Review [node forms](../examples/node-forms) to check visibility for each reviewer.
