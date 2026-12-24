# 5.2 Build a feature by hand

Create the files below in the workspace from [setup](./prepare). The standard CRUD path uses seven complete files. The custom service is optional. You will be able to find, rename and restore a device.

[![Device list with status and recycle bin](/images/guides/ledger-en.png)](/images/guides/ledger-en.png)

## 1. Model and constraints

Create `server/src/modules/asset`. `BaseEntity` supplies tenant, organization and version fields. Include the tenant, number and active-row guard in the unique index. Two tenants can share a device number. Each tenant can only have one active record per number. `@CrudField` describes the UI. The server also validates lengths.

`server/src/modules/asset/entity/device.entity.ts`

```ts
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';
import { Column, Entity, Index } from 'typeorm';
import { BaseEntity, CrudField } from '../../../core/crud/index.js';

@Entity('asset_device')
@Index('uk_asset_device_device_no', ['tenantId', 'deviceNo', 'activeGuard'], {
  unique: true,
})
export class DeviceEntity extends BaseEntity {
  @CrudField({
    label: '设备编号',
    list: { sortable: true },
    form: { component: 'input', required: true },
  })
  @IsString()
  @MaxLength(40)
  @Column({ name: 'device_no', type: 'varchar', length: 40 })
  deviceNo: string;

  @CrudField({
    label: '设备名称',
    list: { sortable: true },
    form: { component: 'input', required: true },
  })
  @IsString()
  @MaxLength(100)
  @Column({ name: 'device_name', type: 'varchar', length: 100 })
  deviceName: string;

  @CrudField({
    label: '启用',
    list: { sortable: true },
    form: { component: 'switch', required: false },
  })
  @IsOptional()
  @IsBoolean()
  @Column({ name: 'enabled', type: 'boolean', default: true })
  enabled: boolean;
}
```

## 2. Migration

Use this migration for a fresh development database. Check table names and migration order in an existing project. Update both the class and filename if changing the timestamp. The reverse migration drops the table. Review [recovery](../deployment/rollback) before handling populated tables.

`server/src/database/migrations/1877351491329-CreateAssetDevice.ts`

```ts
import { Table, type MigrationInterface, type QueryRunner } from 'typeorm';
export class CreateAssetDevice1877351491329 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.createTable(
      new Table({
        name: 'asset_device',
        columns: [
          {
            name: 'id',
            type: 'bigint',
            unsigned: true,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'tenant_id',
            type: 'bigint',
            unsigned: true,
            default: "'1'",
          },
          {
            name: 'org_id',
            type: 'bigint',
            unsigned: true,
            isNullable: true,
          },
          {
            name: 'created_by',
            type: 'bigint',
            unsigned: true,
            isNullable: true,
          },
          {
            name: 'updated_by',
            type: 'bigint',
            unsigned: true,
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'datetime',
            precision: 3,
            default: 'CURRENT_TIMESTAMP(3)',
          },
          {
            name: 'updated_at',
            type: 'datetime',
            precision: 3,
            default: 'CURRENT_TIMESTAMP(3)',
            onUpdate: 'CURRENT_TIMESTAMP(3)',
          },
          {
            name: 'version',
            type: 'int',
            unsigned: true,
            default: '1',
          },
          {
            name: 'deleted_at',
            type: 'datetime',
            precision: 3,
            isNullable: true,
          },
          {
            name: 'active_guard',
            type: 'tinyint',
            isNullable: true,
            asExpression: 'IF(`deleted_at` IS NULL, 1, NULL)',
            generatedType: 'STORED',
          },
          {
            name: 'delete_batch',
            type: 'char',
            length: '36',
            isNullable: true,
          },
          {
            name: 'device_no',
            type: 'varchar',
            length: '40',
            isNullable: false,
            comment: '设备编号',
          },
          {
            name: 'device_name',
            type: 'varchar',
            length: '100',
            isNullable: false,
            comment: '设备名称',
          },
          {
            name: 'enabled',
            type: 'boolean',
            isNullable: false,
            comment: '启用',
            default: '1',
          },
        ],
        indices: [
          {
            columnNames: ['tenant_id'],
          },
          {
            columnNames: ['org_id'],
          },
          {
            name: 'uk_asset_device_device_no',
            columnNames: ['tenant_id', 'device_no', 'active_guard'],
            isUnique: true,
          },
        ],
      }),
    );
  }
  async down(q: QueryRunner): Promise<void> {
    await q.dropTable('asset_device');
  }
}
```

## 3. Service, endpoints and module

`BaseController` uses `BaseService` by default. Specify keyword fields, an exact status filter and data scope. Keep permanent deletion out of ordinary roles.

`server/src/modules/asset/controller/admin/device.controller.ts`

```ts
import { BaseController, CrudController } from '../../../../core/crud/index.js';
import { DeviceEntity } from '../../entity/device.entity.js';

@CrudController({
  prefix: 'asset/device',
  label: '设备台账',
  entity: DeviceEntity,
  api: [
    'page',
    'info',
    'add',
    'update',
    'delete',
    'recycle',
    'restore',
    'purge',
  ],
  delete: 'soft',
  dataScope: true,
  pageQuery: {
    keyWords: ['deviceNo', 'deviceName'],
    fieldEq: ['enabled'],
  },
})
export class DeviceController extends BaseController<DeviceEntity> {}
```



`server/src/modules/asset/device.module.ts`

```ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeviceController } from './controller/admin/device.controller.js';
import { DeviceEntity } from './entity/device.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([DeviceEntity])],
  controllers: [DeviceController],
})
export class DeviceModule {}
```

For custom hooks, create `asset/service/device.service.ts`. Import the service in both the controller and the module. Add `service: DeviceService` to the decorator and `providers: [DeviceService]` to the module.

```ts
import { Injectable } from '@nestjs/common';
import { BaseService } from '../../../core/crud/index.js';
import { DeviceEntity } from '../entity/device.entity.js';

@Injectable()
export class DeviceService extends BaseService<DeviceEntity> {}
```

## 4. Discovery and permissions

The first manifest lets the synchronization command discover the module. The second defines the page and button grants. The component path omits `index.vue`.

`server/src/modules/asset/device.jim.json`

```json
{
  "state": "enabled",
  "spec": {
    "version": 1,
    "moduleName": "asset",
    "businessName": "device",
    "title": "设备台账",
    "permissionPrefix": "asset:device",
    "tableName": "asset_device",
    "template": "single",
    "options": {
      "scopeEnabled": true,
      "deleteMode": "soft",
      "exportEnabled": false
    },
    "fields": [
      {
        "property": "deviceNo",
        "column": "device_no",
        "label": "设备编号",
        "type": "string",
        "length": 40,
        "unique": true
      },
      {
        "property": "deviceName",
        "column": "device_name",
        "label": "设备名称",
        "type": "string",
        "length": 100
      },
      {
        "property": "enabled",
        "column": "enabled",
        "label": "启用",
        "type": "boolean",
        "defaultValue": true
      }
    ]
  }
}
```



`server/src/modules/asset/device.menu.json`

```json
{
  "parentMenuId": null,
  "page": {
    "title": "设备台账",
    "path": "/asset/device",
    "component": "asset/device",
    "permission": "asset:device:page"
  },
  "buttons": [
    {
      "title": "详情",
      "permission": "asset:device:info"
    },
    {
      "title": "新增",
      "permission": "asset:device:add"
    },
    {
      "title": "修改",
      "permission": "asset:device:update"
    },
    {
      "title": "删除",
      "permission": "asset:device:delete"
    },
    {
      "title": "回收站",
      "permission": "asset:device:recycle"
    },
    {
      "title": "恢复",
      "permission": "asset:device:restore"
    },
    {
      "title": "彻底删除",
      "permission": "asset:device:purge"
    }
  ]
}
```

## 5. Vue page

Create the matching file in `admin`. `assetDevice` is the operation prefix in the generated client. `addDefaults` initializes new rows only. Editing a disabled device must keep it disabled. Operations become available after the API sync.

`admin/src/views/asset/device/index.vue`

```vue
<script setup lang="ts">
import CrudPage from "@/components/Crud/CrudPage.vue";
import { generatedCrud } from "@/platform/generated-crud";
const { port, permissions } = generatedCrud("assetDevice", "asset:device");
const addDefaults = { enabled: true };
</script>

<template>
  <div class="generated-page">
    <CrudPage
      :port="port"
      :permissions="permissions"
      :page-key="'asset/device'"
      :add-defaults="addDefaults"
    />
  </div>
</template>
```

## 6. Registration, migration and client generation {#install}

In `server` run the first line separately. Check the proposed files and substitute the returned digest for `<digest>`. Verify the isolated development database before continuing.

```bash
pnpm jim sync
pnpm jim sync --apply <digest>
pnpm build
node dist/scripts/bootstrap-local.js --migrate-only
node dist/scripts/bootstrap-local.js --menus-only
node dist/scripts/export-openapi.js
```

Check the module and migration in `src/installed.ts`, the frontend entry in `admin/src/platform/installed.ts` and the endpoints in `openapi/admin.json`. Expect one page and seven buttons. Review and save the backend contract locally as described in [API sync](../backend/contracts), then generate the client.

```bash
cd ../admin
pnpm gen:api
pnpm typecheck
```

## 7. Grant access and verify

1. Restart both services. For an existing tenant first add Business modules → Device and required buttons to its plan as a platform administrator. Then assign role permissions. Menu synchronization leaves existing plans unchanged. Sign back in to `default`.
2. Open Device and confirm a successful `POST /admin/asset/device/page` in Network. For a direct-link 404 check the plan, role and page registration. Check button permissions for a rejected action.
3. Add `DEV-002` with the switch on. Add `DEV-003` with the switch off. Search by number, rename the second device and check it stays disabled.
4. Delete the second device from More, open the recycle bin, select it and restore it. Check the original number and state. Verify that a read-only account cannot add or edit.

Finish with [the shared checks and disable drill](./prepare#verify).
