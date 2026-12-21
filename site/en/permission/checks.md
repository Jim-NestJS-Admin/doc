# Diagnose a denied request

## Diagnose by symptom

Check page access, reads, writes and record scope separately. Reproduce in a fresh session and record the tenant, organization, time, endpoint, status and request ID. Keep credentials out of logs.

|Symptom|Check|
|---|---|
|Direct URL returns 404|`asset/device` registration, menu sync, plan, role, then sign in again|
|Edit fails after listing|Compare `asset:device:page` and `asset:device:update` in the current organization|
|Empty results|Clear filters, check scope and recycling, then try a known visible record|
|Missing fields|Compare list and details with field rules. Check export restrictions too|

## Compare two operators

Give A read and write access and B read only. Search and rename the same test device. B should lack the button and receive a denial from the endpoint. Revoke A's write grant and retry from the existing page. Review [audit records](../system/audit).
