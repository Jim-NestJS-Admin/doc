# API reference

Search this page for a path or operation ID. A dash means the contract lists no permission code. Authentication or other checks can still apply. See [API synchronization](../backend/contracts) for request and response types.

This index covers the admin and member OpenAPI snapshots. For public site delivery, see [Nuxt](../cms/cms).

## Dictionaries and parameters {#settings}

[Read the guide](../system/settings) · 22 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/system/dict-item/add` | `systemDictItemAdd` | `system:dict-item:add` |
| `POST /admin/system/dict-item/delete` | `systemDictItemDelete` | `system:dict-item:delete` |
| `POST /admin/system/dict-item/export` | `systemDictItemExport` | `system:dict-item:export` |
| `POST /admin/system/dict-item/info` | `systemDictItemInfo` | `system:dict-item:info` |
| `POST /admin/system/dict-item/page` | `systemDictItemPage` | `system:dict-item:page` |
| `GET /admin/system/dict-item/schema` | `systemDictItemSchema` | `system:dict-item:page` |
| `POST /admin/system/dict-item/update` | `systemDictItemUpdate` | `system:dict-item:update` |
| `POST /admin/system/dict-type/add` | `systemDictTypeAdd` | `system:dict-type:add` |
| `GET /admin/system/dict-type/data` | `systemDictionaryOptions` | — |
| `POST /admin/system/dict-type/delete` | `systemDictTypeDelete` | `system:dict-type:delete` |
| `POST /admin/system/dict-type/export` | `systemDictTypeExport` | `system:dict-type:export` |
| `POST /admin/system/dict-type/info` | `systemDictTypeInfo` | `system:dict-type:info` |
| `POST /admin/system/dict-type/page` | `systemDictTypePage` | `system:dict-type:page` |
| `GET /admin/system/dict-type/schema` | `systemDictTypeSchema` | `system:dict-type:page` |
| `POST /admin/system/dict-type/update` | `systemDictTypeUpdate` | `system:dict-type:update` |
| `POST /admin/system/parameter/add` | `systemParameterAdd` | `system:parameter:add` |
| `POST /admin/system/parameter/delete` | `systemParameterDelete` | `system:parameter:delete` |
| `POST /admin/system/parameter/export` | `systemParameterExport` | `system:parameter:export` |
| `POST /admin/system/parameter/info` | `systemParameterInfo` | `system:parameter:info` |
| `POST /admin/system/parameter/page` | `systemParameterPage` | `system:parameter:page` |
| `GET /admin/system/parameter/schema` | `systemParameterSchema` | `system:parameter:page` |
| `POST /admin/system/parameter/update` | `systemParameterUpdate` | `system:parameter:update` |

## Preview and bind numbers {#numbering}

[Read the guide](../system/numbering) · 15 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/system/code-rule/add` | `systemCodeRuleAdd` | `system:code-rule:add` |
| `POST /admin/system/code-rule/binding/set` | `codeRuleBindingSet` | `system:code-rule:bind` |
| `POST /admin/system/code-rule/delete` | `systemCodeRuleDelete` | `system:code-rule:delete` |
| `POST /admin/system/code-rule/history` | `codeRuleHistory` | `system:code-rule:info` |
| `POST /admin/system/code-rule/info` | `systemCodeRuleInfo` | `system:code-rule:info` |
| `POST /admin/system/code-rule/page` | `systemCodeRulePage` | `system:code-rule:page` |
| `POST /admin/system/code-rule/preview` | `codeRulePreview` | `system:code-rule:preview` |
| `GET /admin/system/code-rule/schema` | `systemCodeRuleSchema` | `system:code-rule:page` |
| `POST /admin/system/code-rule/timezones` | `codeRuleTimeZones` | `system:code-rule:page` |
| `POST /admin/system/code-rule/update` | `systemCodeRuleUpdate` | `system:code-rule:update` |
| `POST /admin/system/code-rule/usage/list` | `codeRuleUsageList` | `system:code-rule:page` |
| `POST /admin/system/code-rule/validate` | `codeRuleValidate` | `system:code-rule:preview` |
| `POST /admin/system/code-sequence/info` | `systemCodeSequenceInfo` | `system:code-sequence:info` |
| `POST /admin/system/code-sequence/page` | `systemCodeSequencePage` | `system:code-sequence:page` |
| `GET /admin/system/code-sequence/schema` | `systemCodeSequenceSchema` | `system:code-sequence:page` |

## List and form layouts {#page-settings}

[Read the guide](../components/page-settings) · 7 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `GET /admin/system/page-config` | `systemPageConfigInfo` | `system:page-config:info` |
| `GET /admin/system/page-config/catalog` | `systemPageConfigCatalog` | `system:page-config:info` |
| `POST /admin/system/page-config/history` | `systemPageConfigHistory` | `system:page-config:info` |
| `POST /admin/system/page-config/history-info` | `systemPageConfigHistoryInfo` | `system:page-config:info` |
| `POST /admin/system/page-config/reset` | `systemPageConfigReset` | `system:page-config:update` |
| `POST /admin/system/page-config/restore` | `systemPageConfigRestore` | `system:page-config:update` |
| `POST /admin/system/page-config/save` | `systemPageConfigSave` | `system:page-config:update` |

## CRUD and sample orders {#crud}

[Read the guide](../crud/crud) · 9 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/order/test/add` | `orderTestAdd` | `order:test:add` |
| `POST /admin/order/test/delete` | `orderTestDelete` | `order:test:delete` |
| `POST /admin/order/test/export` | `orderTestExport` | `order:test:export` |
| `POST /admin/order/test/info` | `orderTestInfo` | `order:test:info` |
| `POST /admin/order/test/page` | `orderTestPage` | `order:test:page` |
| `POST /admin/order/test/review-plan` | `orderTestReviewPlan` | `order:test:submit` |
| `GET /admin/order/test/schema` | `orderTestSchema` | `order:test:page` |
| `POST /admin/order/test/submit` | `orderTestSubmit` | `order:test:submit` |
| `POST /admin/order/test/update` | `orderTestUpdate` | `order:test:update` |

## Project setup and supplier onboarding {#starter}

[Read the guide](../examples/starter) · 11 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/purchasing/supplier/add` | `purchasingSupplierAdd` | `purchasing:supplier:add` |
| `POST /admin/purchasing/supplier/delete` | `purchasingSupplierDelete` | `purchasing:supplier:delete` |
| `POST /admin/purchasing/supplier/info` | `purchasingSupplierInfo` | `purchasing:supplier:info` |
| `POST /admin/purchasing/supplier/page` | `purchasingSupplierPage` | `purchasing:supplier:page` |
| `POST /admin/purchasing/supplier/purge` | `purchasingSupplierPurge` | `purchasing:supplier:purge` |
| `POST /admin/purchasing/supplier/recycle/page` | `purchasingSupplierRecyclePage` | `purchasing:supplier:recycle` |
| `POST /admin/purchasing/supplier/restore` | `purchasingSupplierRestore` | `purchasing:supplier:restore` |
| `POST /admin/purchasing/supplier/review-plan` | `purchasingSupplierReviewPlan` | `purchasing:supplier:submit` |
| `GET /admin/purchasing/supplier/schema` | `purchasingSupplierSchema` | `purchasing:supplier:page` |
| `POST /admin/purchasing/supplier/submit` | `purchasingSupplierSubmit` | `purchasing:supplier:submit` |
| `POST /admin/purchasing/supplier/update` | `purchasingSupplierUpdate` | `purchasing:supplier:update` |

## Code generation {#codegen}

[Read the guide](../generator/codegen) · 24 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/dev/codegen/delete` | `devCodegenDelete` | `dev:codegen:delete` |
| `POST /admin/dev/codegen/delivery` | `devCodegenDelivery` | `dev:codegen:list` |
| `POST /admin/dev/codegen/download` | `devCodegenDownload` | `dev:codegen:save` |
| `POST /admin/dev/codegen/export-plugin` | `devCodegenExportPlugin` | `dev:codegen:save` |
| `POST /admin/dev/codegen/field-types` | `devCodegenFieldTypes` | `dev:codegen:save` |
| `POST /admin/dev/codegen/import` | `devCodegenImport` | `dev:codegen:save` |
| `POST /admin/dev/codegen/import-spec` | `devCodegenImportSpec` | `dev:codegen:save` |
| `POST /admin/dev/codegen/info` | `devCodegenInfo` | `dev:codegen:list` |
| `POST /admin/dev/codegen/list` | `devCodegenList` | `dev:codegen:list` |
| `POST /admin/dev/codegen/module-impact` | `devCodegenImpact` | `dev:codegen:list` |
| `POST /admin/dev/codegen/module-state` | `devCodegenState` | `dev:codegen:write` |
| `POST /admin/dev/codegen/plan` | `devCodegenPlan` | `dev:codegen:list` |
| `POST /admin/dev/codegen/plugins` | `devCodegenPlugins` | `dev:codegen:list` |
| `POST /admin/dev/codegen/preview` | `devCodegenPreview` | `dev:codegen:save` |
| `POST /admin/dev/codegen/preview-spec` | `devCodegenPreviewSpec` | `dev:codegen:save` |
| `POST /admin/dev/codegen/register` | `devCodegenRegister` | `dev:codegen:write` |
| `POST /admin/dev/codegen/save` | `devCodegenSave` | `dev:codegen:save` |
| `POST /admin/dev/codegen/save-spec` | `devCodegenSaveSpec` | `dev:codegen:save` |
| `POST /admin/dev/codegen/schema-spec` | `devCodegenSchemaSpec` | `dev:codegen:save` |
| `POST /admin/dev/codegen/sync` | `devCodegenSync` | `dev:codegen:save` |
| `POST /admin/dev/codegen/tables` | `devCodegenTables` | `dev:codegen:save` |
| `POST /admin/dev/codegen/validate-spec` | `devCodegenValidateSpec` | `dev:codegen:save` |
| `POST /admin/dev/codegen/write` | `devCodegenWrite` | `dev:codegen:write` |
| `POST /admin/dev/codegen/write-spec` | `devCodegenWriteSpec` | `dev:codegen:write` |

## Sign-in and profile {#login}

[Read the guide](../security/login) · 16 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `GET /admin/auth/captcha` | `authCaptcha` | — |
| `POST /admin/auth/login` | `authLogin` | — |
| `POST /admin/auth/logout` | `authLogout` | — |
| `POST /admin/auth/refresh` | `authRefresh` | — |
| `GET /admin/auth/tenant-hint` | `authTenantHint` | — |
| `POST /admin/session/authenticator/begin` | `sessionAuthenticatorBegin` | — |
| `POST /admin/session/authenticator/confirm` | `sessionAuthenticatorConfirm` | — |
| `POST /admin/session/authenticator/disable` | `sessionAuthenticatorDisable` | — |
| `POST /admin/session/authenticator/recovery-codes` | `sessionAuthenticatorRecoveryCodes` | — |
| `GET /admin/session/authenticator/status` | `sessionAuthenticatorStatus` | — |
| `GET /admin/session/menu` | `sessionMenu` | — |
| `GET /admin/session/preference` | `sessionPreferenceGet` | — |
| `POST /admin/session/preference/delete` | `sessionPreferenceDelete` | — |
| `POST /admin/session/preference/save` | `sessionPreferenceSave` | — |
| `GET /admin/session/profile` | `sessionProfile` | — |
| `POST /admin/session/switch-org` | `sessionSwitchOrg` | — |

## Tenants and plans {#tenant}

[Read the guide](../permission/tenant) · 16 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/platform/package/add` | `platformPackageAdd` | `platform:package:add` |
| `POST /admin/platform/package/delete` | `platformPackageDelete` | `platform:package:delete` |
| `POST /admin/platform/package/export` | `platformPackageExport` | `platform:package:export` |
| `POST /admin/platform/package/info` | `platformPackageInfo` | `platform:package:info` |
| `POST /admin/platform/package/menus` | `platformPackageMenus` | `platform:package:info` |
| `POST /admin/platform/package/page` | `platformPackagePage` | `platform:package:page` |
| `GET /admin/platform/package/schema` | `platformPackageSchema` | `platform:package:page` |
| `POST /admin/platform/package/update` | `platformPackageUpdate` | `platform:package:update` |
| `POST /admin/platform/tenant/add` | `platformTenantAdd` | `platform:tenant:add` |
| `POST /admin/platform/tenant/delete` | `platformTenantDelete` | `platform:tenant:delete` |
| `POST /admin/platform/tenant/export` | `platformTenantExport` | `platform:tenant:export` |
| `POST /admin/platform/tenant/info` | `platformTenantInfo` | `platform:tenant:info` |
| `POST /admin/platform/tenant/page` | `platformTenantPage` | `platform:tenant:page` |
| `GET /admin/platform/tenant/schema` | `platformTenantSchema` | `platform:tenant:page` |
| `POST /admin/platform/tenant/update` | `platformTenantUpdate` | `platform:tenant:update` |
| `POST /admin/platform/tenant/usage` | `platformTenantUsage` | `platform:tenant:info` |

## Organizations and roles {#access}

[Read the guide](../permission/access) · 70 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `GET /admin/system/field-perm/registry` | `systemFieldPermRegistry` | `system:field:list` |
| `POST /admin/system/field/add` | `systemFieldAdd` | `system:field:add` |
| `POST /admin/system/field/delete` | `systemFieldDelete` | `system:field:delete` |
| `POST /admin/system/field/info` | `systemFieldInfo` | `system:field:info` |
| `GET /admin/system/field/overview` | `systemFieldOverview` | `system:field:page` |
| `POST /admin/system/field/page` | `systemFieldPage` | `system:field:page` |
| `POST /admin/system/field/save` | `systemFieldSave` | `system:field:update` |
| `GET /admin/system/field/schema` | `systemFieldSchema` | `system:field:page` |
| `POST /admin/system/field/update` | `systemFieldUpdate` | `system:field:update` |
| `POST /admin/system/menu/add` | `systemMenuAdd` | `system:menu:add` |
| `POST /admin/system/menu/delete` | `systemMenuDelete` | `system:menu:delete` |
| `POST /admin/system/menu/export` | `systemMenuExport` | `system:menu:export` |
| `POST /admin/system/menu/info` | `systemMenuInfo` | `system:menu:info` |
| `POST /admin/system/menu/page` | `systemMenuPage` | `system:menu:page` |
| `GET /admin/system/menu/schema` | `systemMenuSchema` | `system:menu:page` |
| `POST /admin/system/menu/tree` | `systemMenuTree` | `system:menu:page` |
| `POST /admin/system/menu/update` | `systemMenuUpdate` | `system:menu:update` |
| `POST /admin/system/org/add` | `systemOrgAdd` | `system:org:add` |
| `POST /admin/system/org/delete` | `systemOrgDelete` | `system:org:delete` |
| `POST /admin/system/org/export` | `systemOrgExport` | `system:org:export` |
| `POST /admin/system/org/info` | `systemOrgInfo` | `system:org:info` |
| `POST /admin/system/org/page` | `systemOrgPage` | `system:org:page` |
| `GET /admin/system/org/schema` | `systemOrgSchema` | `system:org:page` |
| `POST /admin/system/org/tree` | `systemOrgTree` | `system:org:page` |
| `POST /admin/system/org/update` | `systemOrgUpdate` | `system:org:update` |
| `GET /admin/system/permission/grantable` | `systemRoleGrantablePermissions` | `system:role:page` |
| `GET /admin/system/permission/list` | `systemPermissionList` | `system:role:info` |
| `POST /admin/system/role-field/add` | `systemRoleFieldAdd` | `system:role-field:add` |
| `POST /admin/system/role-field/delete` | `systemRoleFieldDelete` | `system:role-field:delete` |
| `POST /admin/system/role-field/info` | `systemRoleFieldInfo` | `system:role-field:info` |
| `GET /admin/system/role-field/overview` | `systemRoleFieldOverview` | `system:role-field:page` |
| `POST /admin/system/role-field/page` | `systemRoleFieldPage` | `system:role-field:page` |
| `POST /admin/system/role-field/save` | `systemRoleFieldSave` | `system:role-field:update` |
| `GET /admin/system/role-field/schema` | `systemRoleFieldSchema` | `system:role-field:page` |
| `POST /admin/system/role-field/update` | `systemRoleFieldUpdate` | `system:role-field:update` |
| `POST /admin/system/role/add` | `systemRoleAdd` | `system:role:add` |
| `POST /admin/system/role/delete` | `systemRoleDelete` | `system:role:delete` |
| `POST /admin/system/role/export` | `systemRoleExport` | `system:role:export` |
| `POST /admin/system/role/info` | `systemRoleInfo` | `system:role:info` |
| `POST /admin/system/role/page` | `systemRolePage` | `system:role:page` |
| `GET /admin/system/role/schema` | `systemRoleSchema` | `system:role:page` |
| `POST /admin/system/role/update` | `systemRoleUpdate` | `system:role:update` |
| `POST /admin/system/user-role/add` | `systemUserRoleAdd` | `system:user-role:add` |
| `POST /admin/system/user-role/delete` | `systemUserRoleDelete` | `system:user-role:delete` |
| `POST /admin/system/user-role/export` | `systemUserRoleExport` | `system:user-role:export` |
| `POST /admin/system/user-role/info` | `systemUserRoleInfo` | `system:user-role:info` |
| `POST /admin/system/user-role/page` | `systemUserRolePage` | `system:user-role:page` |
| `GET /admin/system/user-role/schema` | `systemUserRoleSchema` | `system:user-role:page` |
| `POST /admin/system/user-role/update` | `systemUserRoleUpdate` | `system:user-role:update` |
| `POST /admin/system/user-supervisor/add` | `systemUserSupervisorAdd` | `system:user-supervisor:add` |
| `POST /admin/system/user-supervisor/delete` | `systemUserSupervisorDelete` | `system:user-supervisor:delete` |
| `POST /admin/system/user-supervisor/export` | `systemUserSupervisorExport` | `system:user-supervisor:export` |
| `POST /admin/system/user-supervisor/info` | `systemUserSupervisorInfo` | `system:user-supervisor:info` |
| `POST /admin/system/user-supervisor/page` | `systemUserSupervisorPage` | `system:user-supervisor:page` |
| `GET /admin/system/user-supervisor/schema` | `systemUserSupervisorSchema` | `system:user-supervisor:page` |
| `POST /admin/system/user-supervisor/update` | `systemUserSupervisorUpdate` | `system:user-supervisor:update` |
| `GET /admin/system/user/avatar` | `systemUserAvatar` | — |
| `POST /admin/system/user/change-avatar` | `systemUserChangeAvatar` | — |
| `POST /admin/system/user/change-password` | `systemUserChangePassword` | — |
| `POST /admin/system/user/create` | `systemUserCreate` | `system:user:add` |
| `POST /admin/system/user/delete` | `systemUserDelete` | `system:user:delete` |
| `POST /admin/system/user/export` | `systemUserExport` | `system:user:export` |
| `POST /admin/system/user/info` | `systemUserInfo` | `system:user:info` |
| `GET /admin/system/user/me` | `systemUserMe` | — |
| `POST /admin/system/user/page` | `systemUserPage` | `system:user:page` |
| `POST /admin/system/user/reset-password` | `systemUserResetPassword` | `system:user:reset-password` |
| `GET /admin/system/user/schema` | `systemUserSchema` | `system:user:page` |
| `POST /admin/system/user/update` | `systemUserUpdate` | `system:user:update` |
| `POST /admin/system/user/update-profile` | `systemUserUpdateProfile` | — |
| `POST /admin/system/user/upload-avatar` | `systemUserUploadAvatar` | — |

## Members and devices {#members}

[Read the guide](../member/members) · 34 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/member/account/info` | `memberAccountInfo` | `member:account:info` |
| `POST /admin/member/account/overview` | `memberOverview` | `member:account:info` |
| `POST /admin/member/account/page` | `memberAccountPage` | `member:account:page` |
| `POST /admin/member/account/revoke` | `memberRevoke` | `member:account:revoke` |
| `GET /admin/member/account/schema` | `memberAccountSchema` | `member:account:page` |
| `POST /admin/member/account/state` | `memberState` | `member:account:state` |
| `POST /admin/member/client/configure` | `memberConfigure` | `member:client:configure` |
| `POST /admin/member/client/info` | `memberClientInfo` | `member:client:info` |
| `POST /admin/member/client/page` | `memberClientPage` | `member:client:page` |
| `GET /admin/member/client/schema` | `memberClientSchema` | `member:client:page` |
| `POST /app/member/auth/challenge` | `AppMemberLogin_challenge` | — |
| `POST /app/member/auth/login` | `AppMemberLogin_login` | — |
| `POST /app/member/auth/options` | `AppMemberLogin_options` | — |
| `POST /app/member/auth/refresh` | `AppMemberLogin_refresh` | — |
| `POST /app/member/auth/sms` | `AppMemberLogin_send` | — |
| `POST /app/member/auth/wechat` | `AppMemberLogin_wechat` | — |
| `POST /app/member/auth/wechat/start` | `AppMemberLogin_start` | — |
| `POST /app/member/me/info` | `AppMemberProfile_info` | — |
| `POST /app/member/me/logout` | `AppMemberProfile_logout` | — |
| `POST /app/member/me/update` | `AppMemberProfile_update` | — |
| `POST /app/member/me/wechat` | `AppMemberProfile_bind` | — |
| `POST /app/member/me/wechat/start` | `AppMemberProfile_start` | — |
| `POST /web/member/auth/challenge` | `WebMemberLogin_challenge` | — |
| `POST /web/member/auth/login` | `WebMemberLogin_login` | — |
| `POST /web/member/auth/options` | `WebMemberLogin_options` | — |
| `POST /web/member/auth/refresh` | `WebMemberLogin_refresh` | — |
| `POST /web/member/auth/sms` | `WebMemberLogin_send` | — |
| `POST /web/member/auth/wechat` | `WebMemberLogin_wechat` | — |
| `POST /web/member/auth/wechat/start` | `WebMemberLogin_start` | — |
| `POST /web/member/me/info` | `WebMemberProfile_info` | — |
| `POST /web/member/me/logout` | `WebMemberProfile_logout` | — |
| `POST /web/member/me/update` | `WebMemberProfile_update` | — |
| `POST /web/member/me/wechat` | `WebMemberProfile_bind` | — |
| `POST /web/member/me/wechat/start` | `WebMemberProfile_start` | — |

## Forms and submissions {#forms}

[Read the guide](../form/forms) · 17 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/form/definition/add` | `formDefinitionAdd` | `form:definition:add` |
| `POST /admin/form/definition/current-page` | `formDefinitionCurrentPage` | `form:definition:page` |
| `POST /admin/form/definition/info` | `formDefinitionInfo` | `form:definition:info` |
| `POST /admin/form/definition/inspect` | `formDefinitionInspect` | `form:definition:info` |
| `POST /admin/form/definition/page` | `formDefinitionPage` | `form:definition:page` |
| `POST /admin/form/definition/revise` | `formDefinitionRevise` | `form:definition:update` |
| `GET /admin/form/definition/schema` | `formDefinitionSchema` | `form:definition:page` |
| `POST /admin/form/definition/set-archived` | `formDefinitionSetArchived` | `form:definition:update` |
| `POST /admin/form/definition/validate` | `formDefinitionValidate` | `form:definition:validate` |
| `POST /admin/form/reference/read` | `formReferenceRead` | — |
| `POST /admin/form/reference/search` | `formReferenceSearch` | — |
| `POST /admin/form/reference/sources` | `formReferenceSources` | — |
| `POST /admin/form/submission/add` | `formSubmissionAdd` | `form:submission:add` |
| `POST /admin/form/submission/info` | `formSubmissionInfo` | `form:submission:info` |
| `POST /admin/form/submission/mine` | `formSubmissionMine` | `form:submission:page` |
| `POST /admin/form/submission/page` | `formSubmissionPage` | `form:submission:page` |
| `GET /admin/form/submission/schema` | `formSubmissionSchema` | `form:submission:page` |

## Workflows and approvals {#workflow}

[Read the guide](../workflow/workflow) · 44 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/workflow/definition/add` | `workflowDefinitionAdd` | `workflow:definition:add` |
| `POST /admin/workflow/definition/available` | `workflowDefinitionAvailable` | `workflow:instance:add` |
| `POST /admin/workflow/definition/hooks` | `workflowDefinitionHooks` | `workflow:definition:info` |
| `POST /admin/workflow/definition/info` | `workflowDefinitionInfo` | `workflow:definition:info` |
| `POST /admin/workflow/definition/inspect` | `workflowDefinitionInspect` | `workflow:definition:info` |
| `POST /admin/workflow/definition/page` | `workflowDefinitionPage` | `workflow:definition:page` |
| `POST /admin/workflow/definition/publish` | `workflowDefinitionPublish` | `workflow:definition:publish` |
| `POST /admin/workflow/definition/revise` | `workflowDefinitionRevise` | `workflow:definition:update` |
| `GET /admin/workflow/definition/schema` | `workflowDefinitionSchema` | `workflow:definition:page` |
| `POST /admin/workflow/definition/sources` | `workflowDefinitionSources` | `workflow:definition:info` |
| `POST /admin/workflow/directory/organizations` | `workflowDirectoryOrganizations` | `workflow:directory:page` |
| `POST /admin/workflow/directory/page` | `workflowDirectoryPage` | `workflow:directory:page` |
| `POST /admin/workflow/instance/attachment` | `workflowInstanceAttachment` | `workflow:instance:info` |
| `POST /admin/workflow/instance/document` | `workflowInstanceDocument` | `workflow:instance:info` |
| `POST /admin/workflow/instance/draft-info` | `workflowInstanceDraftInfo` | `workflow:instance:add` |
| `POST /admin/workflow/instance/draft-page` | `workflowInstanceDraftPage` | `workflow:instance:add` |
| `POST /admin/workflow/instance/draft-save` | `workflowInstanceDraftSave` | `workflow:instance:add` |
| `POST /admin/workflow/instance/form-attachment` | `workflowInstanceFormAttachment` | `workflow:instance:info` |
| `POST /admin/workflow/instance/info` | `workflowInstanceInfo` | `workflow:instance:info` |
| `POST /admin/workflow/instance/page` | `workflowInstancePage` | `workflow:instance:page` |
| `POST /admin/workflow/instance/preview` | `workflowInstancePreview` | `workflow:instance:info` |
| `POST /admin/workflow/instance/resubmit` | `workflowInstanceResubmit` | `workflow:instance:resubmit` |
| `GET /admin/workflow/instance/schema` | `workflowInstanceSchema` | `workflow:instance:page` |
| `POST /admin/workflow/instance/start` | `workflowInstanceStart` | `workflow:instance:add` |
| `POST /admin/workflow/instance/start-application` | `workflowInstanceStartApplication` | `workflow:instance:add` |
| `POST /admin/workflow/instance/submission-history` | `workflowInstanceSubmissionHistory` | `workflow:instance:info` |
| `POST /admin/workflow/instance/urge` | `workflowInstanceUrge` | `workflow:instance:urge` |
| `POST /admin/workflow/instance/withdraw` | `workflowInstanceWithdraw` | `workflow:instance:withdraw` |
| `POST /admin/workflow/record/info` | `workflowRecordInfo` | `workflow:record:info` |
| `POST /admin/workflow/record/page` | `workflowRecordPage` | `workflow:record:page` |
| `GET /admin/workflow/record/schema` | `workflowRecordSchema` | `workflow:record:page` |
| `POST /admin/workflow/task/approve` | `workflowTaskApprove` | `workflow:task:approve` |
| `POST /admin/workflow/task/claim` | `workflowTaskClaim` | `workflow:task:approve` |
| `POST /admin/workflow/task/delegation` | `workflowTaskDelegation` | `workflow:task:page` |
| `POST /admin/workflow/task/handover` | `workflowTaskHandover` | `workflow:task:transfer` |
| `POST /admin/workflow/task/info` | `workflowTaskInfo` | `workflow:task:info` |
| `POST /admin/workflow/task/page` | `workflowTaskPage` | `workflow:task:page` |
| `POST /admin/workflow/task/queue` | `workflowTaskQueue` | `workflow:task:page` |
| `POST /admin/workflow/task/recall` | `workflowTaskRecall` | `workflow:task:recall` |
| `POST /admin/workflow/task/reject` | `workflowTaskReject` | `workflow:task:reject` |
| `POST /admin/workflow/task/rework` | `workflowTaskRework` | `workflow:task:rework` |
| `POST /admin/workflow/task/save-delegation` | `workflowTaskSaveDelegation` | `workflow:task:transfer` |
| `GET /admin/workflow/task/schema` | `workflowTaskSchema` | `workflow:task:page` |
| `POST /admin/workflow/task/transfer` | `workflowTaskTransfer` | `workflow:task:transfer` |

## Inbox and pending tasks {#inbox}

[Read the guide](../system/inbox) · 8 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/notify/message/deliveries` | `notifyMessageDeliveries` | `notify:message:info` |
| `POST /admin/notify/message/info` | `notifyMessageInfo` | `notify:message:info` |
| `POST /admin/notify/message/page` | `notifyMessagePage` | `notify:message:page` |
| `POST /admin/notify/message/read` | `notifyMessageRead` | `notify:message:info` |
| `POST /admin/notify/message/read-all` | `notifyMessageReadAll` | `notify:message:info` |
| `POST /admin/notify/message/review-delivery` | `notifyMessageReviewDelivery` | `notify:message:review` |
| `GET /admin/notify/message/schema` | `notifyMessageSchema` | `notify:message:page` |
| `GET /admin/notify/message/unread` | `notifyMessageUnread` | `notify:message:page` |

## Files and storage {#files}

[Read the guide](../system/files) · 15 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/file/asset/download` | `fileAssetDownload` | `file:asset:read` |
| `POST /admin/file/asset/form-upload` | `fileAssetFormUpload` | `file:asset:upload` |
| `POST /admin/file/asset/info` | `fileAssetInfo` | `file:asset:info` |
| `POST /admin/file/asset/page` | `fileAssetPage` | `file:asset:page` |
| `GET /admin/file/asset/schema` | `fileAssetSchema` | `file:asset:page` |
| `POST /admin/file/asset/upload` | `fileAssetUpload` | `file:asset:upload` |
| `POST /admin/file/asset/upload-cancel` | `fileUploadCancel` | `file:asset:upload` |
| `POST /admin/file/asset/upload-finish` | `fileUploadFinish` | `file:asset:upload` |
| `POST /admin/file/asset/upload-part` | `fileUploadPart` | `file:asset:upload` |
| `GET /admin/file/asset/upload-policy` | `fileUploadPolicy` | `file:asset:upload` |
| `POST /admin/file/asset/upload-start` | `fileUploadStart` | `file:asset:upload` |
| `GET /admin/file/storage` | `fileStorageInfo` | `file:storage:info` |
| `POST /admin/file/storage/save` | `fileStorageSave` | `file:storage:update` |
| `GET /admin/file/storage/upload-policy` | `fileStoragePolicy` | `file:storage:info` |
| `POST /admin/file/storage/upload-policy` | `fileUploadPolicySave` | `file:storage:update` |

## Sites, languages and menus {#sites}

[Read the guide](../cms/sites) · 33 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/cms/channel/add` | `cmsChannelAdd` | `cms:channel:add` |
| `POST /admin/cms/channel/delete` | `cmsChannelDelete` | `cms:channel:delete` |
| `POST /admin/cms/channel/info` | `cmsChannelInfo` | `cms:channel:info` |
| `POST /admin/cms/channel/page` | `cmsChannelPage` | `cms:channel:page` |
| `GET /admin/cms/channel/schema` | `cmsChannelSchema` | `cms:channel:page` |
| `POST /admin/cms/channel/tree` | `cmsChannelTree` | `cms:channel:page` |
| `POST /admin/cms/channel/update` | `cmsChannelUpdate` | `cms:channel:update` |
| `POST /admin/cms/content/action` | `cmsContentAction` | `cms:content:publish` |
| `POST /admin/cms/content/config` | `cmsContentConfig` | `cms:content:settings` |
| `POST /admin/cms/content/configure` | `cmsContentConfigure` | `cms:content:configure` |
| `POST /admin/cms/content/detail` | `cmsContentDetail` | `cms:content:info` |
| `POST /admin/cms/content/library` | `cmsContentLibrary` | `cms:content:page` |
| `POST /admin/cms/content/media` | `cmsContentMedia` | `cms:content:media` |
| `POST /admin/cms/content/menu` | `cmsMenuRead` | `cms:content:info` |
| `POST /admin/cms/content/page` | `cmsContentPage` | `cms:content:page` |
| `POST /admin/cms/content/reference` | `cmsContentReference` | `cms:content:info` |
| `POST /admin/cms/content/save` | `cmsContentSave` | `cms:content:edit` |
| `POST /admin/cms/content/save-menu` | `cmsMenuSave` | `cms:content:edit` |
| `POST /admin/cms/content/schema` | `cmsContentSchema` | `cms:content:info` |
| `POST /admin/cms/content/type` | `cmsContentType` | `cms:content:model` |
| `POST /admin/cms/locale/add` | `cmsLocaleAdd` | `cms:locale:add` |
| `POST /admin/cms/locale/delete` | `cmsLocaleDelete` | `cms:locale:delete` |
| `POST /admin/cms/locale/info` | `cmsLocaleInfo` | `cms:locale:info` |
| `POST /admin/cms/locale/page` | `cmsLocalePage` | `cms:locale:page` |
| `GET /admin/cms/locale/schema` | `cmsLocaleSchema` | `cms:locale:page` |
| `POST /admin/cms/locale/update` | `cmsLocaleUpdate` | `cms:locale:update` |
| `POST /admin/cms/site/add` | `cmsSiteAdd` | `cms:site:add` |
| `POST /admin/cms/site/delete` | `cmsSiteDelete` | `cms:site:delete` |
| `POST /admin/cms/site/info` | `cmsSiteInfo` | `cms:site:info` |
| `POST /admin/cms/site/page` | `cmsSitePage` | `cms:site:page` |
| `GET /admin/cms/site/schema` | `cmsSiteSchema` | `cms:site:page` |
| `POST /admin/cms/site/timezones` | `cmsSiteTimeZones` | `cms:site:page` |
| `POST /admin/cms/site/update` | `cmsSiteUpdate` | `cms:site:update` |

## WeCom, DingTalk and Feishu {#integrations}

[Read the guide](../integration/integrations) · 19 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/integration/app/info` | `integrationAppInfo` | `integration:app:info` |
| `POST /admin/integration/app/page` | `integrationAppPage` | `integration:app:page` |
| `POST /admin/integration/app/save` | `integrationAppSave` | `integration:app:update` |
| `GET /admin/integration/app/schema` | `integrationAppSchema` | `integration:app:page` |
| `POST /admin/integration/app/sync` | `integrationAppSync` | `integration:app:sync` |
| `POST /admin/integration/login/exchange` | `integrationLoginExchange` | — |
| `POST /admin/integration/login/start` | `integrationLoginStart` | — |
| `POST /admin/integration/sync-log/info` | `integrationSyncLogInfo` | `integration:sync-log:info` |
| `POST /admin/integration/sync-log/page` | `integrationSyncLogPage` | `integration:sync-log:page` |
| `GET /admin/integration/sync-log/schema` | `integrationSyncLogSchema` | `integration:sync-log:page` |
| `GET /admin/social/binding` | `socialBindingList` | — |
| `POST /admin/social/binding/exchange` | `socialBindingExchange` | — |
| `POST /admin/social/binding/start` | `socialBindingStart` | — |
| `POST /admin/social/binding/unlink` | `socialBindingUnlink` | — |
| `GET /admin/social/config` | `socialConfigList` | `integration:app:page` |
| `POST /admin/social/config/save` | `socialConfigSave` | `integration:app:update` |
| `POST /admin/social/login/exchange` | `socialLoginExchange` | — |
| `GET /admin/social/login/options` | `socialLoginOptions` | — |
| `POST /admin/social/login/start` | `socialLoginStart` | — |

## OAuth, SSO and grants {#oauth}

[Read the guide](../oauth/oauth) · 23 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/oauth/client/delete` | `oauthClientDelete` | `oauth:client:delete` |
| `POST /admin/oauth/client/info` | `oauthClientInfo` | `oauth:client:info` |
| `GET /admin/oauth/client/integration` | `oauthIntegrationInfo` | `oauth:client:info` |
| `POST /admin/oauth/client/integration-save` | `oauthIntegrationSave` | `oauth:client:update` |
| `POST /admin/oauth/client/page` | `oauthClientPage` | `oauth:client:page` |
| `POST /admin/oauth/client/save` | `oauthClientSave` | `oauth:client:update` |
| `GET /admin/oauth/client/schema` | `oauthClientSchema` | `oauth:client:page` |
| `GET /admin/oauth/client/scopes` | `oauthScopes` | `oauth:client:page` |
| `GET /admin/oauth/client/status` | `oauthStatus` | `oauth:client:page` |
| `POST /admin/oauth/event/info` | `oauthEventInfo` | `oauth:event:info` |
| `POST /admin/oauth/event/page` | `oauthEventPage` | `oauth:event:page` |
| `GET /admin/oauth/event/schema` | `oauthEventSchema` | `oauth:event:page` |
| `POST /admin/oauth/grant/info` | `oauthGrantInfo` | `oauth:grant:info` |
| `GET /admin/oauth/grant/logout-deliveries` | `oauthLogoutDeliveries` | — |
| `GET /admin/oauth/grant/mine` | `oauthMyGrants` | — |
| `POST /admin/oauth/grant/page` | `oauthGrantPage` | `oauth:grant:page` |
| `POST /admin/oauth/grant/revoke` | `oauthGrantRevoke` | `oauth:grant:revoke` |
| `POST /admin/oauth/grant/revoke-mine` | `oauthMyGrantRevoke` | — |
| `GET /admin/oauth/grant/schema` | `oauthGrantSchema` | `oauth:grant:page` |
| `POST /admin/oauth/grant/sign-out-apps` | `oauthSignOutApps` | — |
| `GET /admin/oauth/interaction` | `oauthInteractionDetails` | — |
| `POST /admin/oauth/interaction/complete` | `oauthInteractionComplete` | — |
| `POST /admin/oauth/service-account/create` | `oauthServiceAccountCreate` | `oauth:service-account:add` |

## MCP tools and approvals {#mcp}

[Read the guide](../mcp/mcp) · 14 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `GET /admin/mcp/config` | `mcpConfiguration` | `mcp:config:info` |
| `GET /admin/mcp/config/access` | `mcpAccess` | `mcp:use` |
| `POST /admin/mcp/config/delegation` | `mcpDelegationSave` | `mcp:delegation:update` |
| `GET /admin/mcp/config/delegations` | `mcpDelegations` | `mcp:delegation:info` |
| `POST /admin/mcp/config/save` | `mcpConfigurationSave` | `mcp:config:update` |
| `POST /admin/mcp/event/info` | `mcpEventInfo` | `mcp:event:info` |
| `POST /admin/mcp/event/page` | `mcpEventPage` | `mcp:event:page` |
| `GET /admin/mcp/event/schema` | `mcpEventSchema` | `mcp:event:page` |
| `POST /admin/mcp/operation-list/info` | `mcpOperationListInfo` | `mcp:operation-list:info` |
| `POST /admin/mcp/operation-list/page` | `mcpOperationListPage` | `mcp:operation-list:page` |
| `GET /admin/mcp/operation-list/schema` | `mcpOperationListSchema` | `mcp:operation-list:page` |
| `POST /admin/mcp/operation/decide` | `mcpOperationDecide` | — |
| `GET /admin/mcp/operation/details` | `mcpOperationDetails` | — |
| `GET /admin/mcp/operation/mine` | `mcpOperations` | — |

## Schedules and queues {#tasks}

[Read the guide](../system/tasks) · 24 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/task/composition/history` | `taskCompositionHistory` | `task:composition:page` |
| `POST /admin/task/composition/operations` | `taskCompositionOperations` | `task:composition:monitor` |
| `POST /admin/task/composition/operations-history` | `taskCompositionOperationsHistory` | `task:composition:monitor` |
| `POST /admin/task/composition/page` | `taskCompositionPage` | `task:composition:page` |
| `POST /admin/task/composition/request-recovery` | `taskCompositionRequest` | `task:composition:request` |
| `POST /admin/task/composition/resume` | `taskCompositionResume` | `task:composition:resume` |
| `POST /admin/task/import/download` | `crudImportDownload` | — |
| `POST /admin/task/import/history` | `crudImportHistory` | — |
| `POST /admin/task/import/preview` | `crudImportPreview` | — |
| `POST /admin/task/import/retry` | `crudImportRetry` | — |
| `POST /admin/task/import/status` | `crudImportStatus` | — |
| `POST /admin/task/import/submit` | `crudImportSubmit` | — |
| `POST /admin/task/import/template` | `crudImportTemplate` | — |
| `POST /admin/task/plan/detail` | `taskPlanDetail` | `task:plan:page` |
| `GET /admin/task/plan/options` | `taskPlanOptions` | `task:plan:page` |
| `POST /admin/task/plan/page` | `taskPlanPage` | `task:plan:page` |
| `POST /admin/task/plan/preview` | `taskPlanPreview` | `task:plan:page` |
| `POST /admin/task/plan/run` | `taskPlanRun` | `task:plan:run` |
| `POST /admin/task/plan/save` | `taskPlanSave` | `task:plan:save` |
| `GET /admin/task/plan/schema` | `taskPlanSchema` | `task:plan:page` |
| `POST /admin/task/plan/toggle` | `taskPlanToggle` | `task:plan:save` |
| `POST /admin/task/run/page` | `taskRunPage` | `task:run:page` |
| `GET /admin/task/run/schema` | `taskRunSchema` | `task:run:page` |
| `GET /admin/task/run/stats` | `taskRunStats` | `task:queue:info` |

## WebSocket updates {#realtime}

[Read the guide](../integration/realtime) · 5 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `GET /admin/platform/realtime/info` | `platformRealtimeInfo` | `platform:realtime:info` |
| `POST /admin/platform/realtime/save` | `platformRealtimeSave` | `platform:realtime:save` |
| `GET /admin/platform/realtime/status` | `platformRealtimeStatus` | `platform:realtime:info` |
| `POST /admin/platform/realtime/test` | `platformRealtimeTest` | `platform:realtime:info` |
| `POST /admin/realtime/ticket` | `realtimeTicket` | — |

## Logs and diagnostics {#audit}

[Read the guide](../system/audit) · 10 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/system/login-log/dashboard` | `systemLoginDashboard` | `system:login-log:page` |
| `POST /admin/system/login-log/export` | `systemLoginLogExport` | `system:login-log:export` |
| `POST /admin/system/login-log/info` | `systemLoginLogInfo` | `system:login-log:info` |
| `POST /admin/system/login-log/page` | `systemLoginLogPage` | `system:login-log:page` |
| `GET /admin/system/login-log/schema` | `systemLoginLogSchema` | `system:login-log:page` |
| `POST /admin/system/operation-log/dashboard` | `systemOperationDashboard` | `system:operation-log:page` |
| `POST /admin/system/operation-log/export` | `systemOperationLogExport` | `system:operation-log:export` |
| `POST /admin/system/operation-log/info` | `systemOperationLogInfo` | `system:operation-log:info` |
| `POST /admin/system/operation-log/page` | `systemOperationLogPage` | `system:operation-log:page` |
| `GET /admin/system/operation-log/schema` | `systemOperationLogSchema` | `system:operation-log:page` |

## Plugin management {#plugins}

[Read the guide](../modules/plugins) · 9 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `POST /admin/platform/plugins/disable` | `platformPluginsDisable` | `platform:plugins:disable` |
| `POST /admin/platform/plugins/enable` | `platformPluginsEnable` | `platform:plugins:enable` |
| `POST /admin/platform/plugins/install` | `platformPluginsInstall` | `platform:plugins:install` |
| `GET /admin/platform/plugins/list` | `platformPluginsList` | `platform:plugins:list` |
| `POST /admin/platform/plugins/rollback` | `platformPluginsRollback` | `platform:plugins:rollback` |
| `POST /admin/platform/plugins/uninstall` | `platformPluginsUninstall` | `platform:plugins:uninstall` |
| `POST /admin/platform/plugins/upgrade` | `platformPluginsUpgrade` | `platform:plugins:upgrade` |
| `POST /admin/platform/plugins/upload` | `platformPluginsUpload` | `platform:plugins:upload` |
| `POST /admin/plugin/{id}/{resource}/{action}` | `pluginResourceExecute` | — |

## Runtime and health checks {#runtime}

[Read the guide](../deployment/runtime) · 1 operations

| Request | Operation ID | Permission |
| --- | --- | --- |
| `GET /admin/platform/monitor/info` | `platformMonitorInfo` | `platform:monitor:info` |
