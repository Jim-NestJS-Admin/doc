# 5.3 使用生成器开发设备管理

验证[资料条目](../cli/create)时，只需按下节配置本机路径，随后返回 CLI 指南。

## 开启本地生成器

完成[准备](./prepare)，确认开发库已有 `sys_codegen`。在新后端本机配置中设置以下项，路径换成自己的绝对路径，租户编号换成自己的测试租户。Windows 可用正斜杠。生产环境禁用生成器。

```ini
NODE_ENV=development
CODEGEN_ENABLED=true
CODEGEN_TENANT_ID=1
CODEGEN_SERVER_ROOT=/absolute/path/to/lab/server
CODEGEN_ADMIN_ROOT=/absolute/path/to/lab/admin
```

## 定义表和表单 {#spec}

<span id="定义表和表单"></span>

把下列内容保存为 `server/device.json`。选择单表，对编号做租户内唯一约束，两个文本字段用于关键字查询，开关用于精确筛选。这里由迁移创建表，无需预先手建同名表。

```json
{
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
```

## 预览并写入

向导使用当前界面语言，切换后请重新预览。命令行默认中文，预览和写入命令都可加 `--lang en`。语言只影响说明，表名和自定义数据保持原样。若有跳过或失败，先看 Git 差异，保留手改并合并所需变更，再重新预览。已经写入的文件会保留。

在 `server` 依次执行。若提示未配置管理端目录，先修复路径再预览。

```bash
pnpm build
pnpm jim plan device.json
pnpm codegen device.json --check --json
pnpm codegen device.json --preview --json
```

展开预览核对 `asset_device` 的索引、`enabled` 的数据库默认值和页面 `addDefaults`、菜单权限、软删除及两端文件路径。确认没有覆盖手写文件后，把尖括号和内容一起替换为刚拿到的指纹。

```bash
pnpm codegen device.json --write --confirm <fingerprint> --json
```

如果指纹失效就重新预览。到[手写版的登记步骤](./manual#install)运行同步、迁移、菜单和接口命令。生成文件成功后仍需给已有套餐授权。用完关闭生成开关，重启服务验证。

最后执行[共同验收](./prepare#verify)，与手动版和 AI 版比较。
