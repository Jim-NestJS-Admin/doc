# 5.2 手动开发设备管理

把项目准备好后，在下列路径创建文件。每个代码块都是完整文件，唯一例外是可选的自定义服务。使用普通 CRUD 时只需七个文件。最终可以按编号搜索、改名和恢复设备。

[![设备台账中的开关和回收站](/images/guides/ledger-zh.png)](/images/guides/ledger-zh.png)

## 1. 约束和实体

创建 `server/src/modules/asset`。`BaseEntity` 已有租户、组织和版本字段。唯一索引覆盖租户、编号和有效行标记。两个租户可以用相同编号，同一租户不能出现两条同号有效记录。`@CrudField` 供页面读取，长度校验仍由服务端执行。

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

## 2. 数据库迁移

下面是空开发库的建表迁移。已有项目先核对时间戳和表名，调整时同时修改文件名、类名和引用。`down` 会删除整张表，有数据后只能按[回退方案](../deployment/rollback)评估。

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

## 3. 服务、接口和模块

`BaseController` 默认使用 `BaseService`。设置搜索字段、启用状态筛选和数据范围，操作列表里包含回收站。不要把永久删除授权给普通操作员。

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

要加入自定义钩子时，才另建 `asset/service/device.service.ts`。在控制器和模块里分别导入它，把 `service: DeviceService` 加入装饰器、`providers: [DeviceService]` 加入模块。

```ts
import { Injectable } from '@nestjs/common';
import { BaseService } from '../../../core/crud/index.js';
import { DeviceEntity } from '../entity/device.entity.js';

@Injectable()
export class DeviceService extends BaseService<DeviceEntity> {}
```

## 4. 描述模块和菜单

第一份清单供同步命令发现模块，第二份定义页面入口和按钮权限。注意组件路径没有 `index.vue`。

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

## 5. 创建页面

在 `admin` 中按组件路径新建页面。`assetDevice` 对应生成客户端操作前缀。`addDefaults` 只填新增表单，编辑时保留数据库的关闭状态。同步 API 前暂时找不到操作是正常的。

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

## 6. 登记、迁移与生成客户端 {#install}

回到 `server`。先单独执行第一条，核对变更路径和新增模块，用返回的摘要替换 `<digest>`。确认是自己的空开发库后再依次运行。

```bash
pnpm jim sync
pnpm jim sync --apply <digest>
pnpm build
node dist/scripts/bootstrap-local.js --migrate-only
node dist/scripts/bootstrap-local.js --menus-only
node dist/scripts/export-openapi.js
```

检查 `src/installed.ts` 中同时出现模块与迁移，检查 `admin/src/platform/installed.ts` 以及 `openapi/admin.json` 中的设备操作。本例新增一个页面和七个按钮。按[同步接口](../backend/contracts)检查并在本地保存后端契约，再生成客户端。

```bash
cd ../admin
pnpm gen:api
pnpm typecheck
```

## 7. 授权并测试

1. 重新启动两端。已有租户先用平台账号在套餐里加入「业务模块 → 设备台账」及需要的按钮，再给租户角色分配权限。菜单同步不会给旧套餐自动扩权。重新登录 `default`。
2. 打开设备台账，在网络面板确认 `POST /admin/asset/device/page` 成功。若直达页面返回 404，检查套餐、角色和页面注册。若操作被拒，核对对应按钮权限。
3. 新增 `DEV-002`，名称填「二号投影仪」，保留默认开启。再加 `DEV-003`，手动关闭。按编号搜索，编辑后一条并确认仍为关闭。
4. 从更多操作选择删除，打开回收站，勾选设备后恢复。返回列表核对编号和状态。换只读账号复测，确认不能新增或修改。

最后完成[共同验收及停用演练](./prepare#verify)。
