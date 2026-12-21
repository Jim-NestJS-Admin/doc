# 目录、模块与数据表

## 从菜单追到表

先完成[设备登记](../quick/manual)，再在浏览器筛选设备。跟着一条请求找文件。

|位置|定位方法|
|---|---|
|页面|`admin/src/views/asset/device/index.vue` 使用 `assetDevice`|
|操作|`admin/src/api/schema.d.ts` 搜索 `assetDevicePage`|
|接口|`server/src/modules/asset/controller/admin/device.controller.ts` 声明 `asset/device`|
|表|`entity/device.entity.ts` 对应 `asset_device`，字段 `deviceNo` 对应 `device_no`|
|装配|`server/src/installed.ts` 导入模块和数据库迁移|

## 校验变更

改列名时先比较实体、迁移和旧数据，再重新[同步接口](../backend/contracts)。只改列表布局时到[页面配置](../components/page-settings)。新业务从 `*.jim.json` 和菜单开始，不直接修改生成清单。
