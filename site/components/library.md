# 组件选择与扩展

<script setup>
import DeviceExample from '../.vitepress/components/DeviceExample.vue'
</script>

## 试试筛选

选「停用」，再切回「全部状态」。对比请求中的 `eq.enabled: false` 和省略条件的区别。点击编号选中一行。这个交互示例只使用两条本地数据，演示请求结构。真正接入 CrudPage 的代码见[设备列表](../frontend/list)。

<DeviceExample />

## 选择组件

从页面需要的交互选择组件。下表路径相对 `admin/src/components/Crud/`。

| 场景 | 入口 | 重点核对 |
| --- | --- | --- |
| 列表、查询与编辑 | CrudPage.vue | 资源声明、权限、回收站 |
| 长列表 | CrudVirtualTable.vue | 滚动后行键、选中状态、固定列 |
| 主子表 | ChildEditor.vue | 新增、删除与只读明细 |
| 行操作 | CrudRowActions.vue | 主要操作、更多和二次确认 |
| 单据 | BusinessDocument.vue | 当前状态、快照与审批历史 |

## 扩展一个操作

在[CRUD 示例](../crud/crud)中找到操作定义。追加用 `extraRowActions`，完整替换用 `rowActions`。权限取自生成的契约，在处理函数中完成确认与刷新。

分别测试普通表和虚拟表。切到英文与窄屏，确认按钮可用、内容不被遮挡、禁止的动作不会出现在更多菜单。展示顺序交给[页面配置](../components/page-settings)。

## 组件目录

下面的文件名相对 `admin/src/components`。先把页面切换到你需要的状态，再对照组件的 `defineProps`、事件和插槽。

|目录或文件|使用位置|调试时先看|
|---|---|---|
|`Crud/useCrud.ts`、`Crud/types.ts`|管理请求、列表状态和字段结构|搜索条件切换时是否丢弃旧结果|
|`Crud/AdvancedQuery.vue`、`Crud/QueryGroupEditor.vue`|组合查询与嵌套条件组|切换且、或后，已隐藏字段是否仍可选择|
|`Crud/ColumnSettings.vue`、`Crud/CrudVirtualTable.vue`|调整列、长列表渲染|隐藏一列再滚动，核对行键和操作列|
|`Crud/CrudRowMenu.vue`、`Crud/CrudRecordDetails.vue`|更多操作、详情弹窗|仅可查看时有无多余写操作|
|`Crud/CrudRankEditor.vue`、`Crud/CrudImport.vue`|排序与导入预览|排序保存前校验版本，错误行阻止导入|
|`Crud/DictionaryValue.vue`|显示字典文字|空值、未知值与脱敏值|
|`ReDialog`、`ReIcon`、`RePerms`|弹窗、图标、权限显示|键盘关闭与无权限状态|
|`ReCol`、`ReText`、`ReSegmented`、`RePureTableBar`|布局、文本、分段选择和工具栏|英文长文本与窄屏换行|
|`FormDesigner`、`MemberPicker`、`SchedulePicker`|表单设计、选人、调度|选项范围、时区与必填规则|
|`ContentReference.vue`、`DeliveryLog.vue`|内容引用、投递记录|无权资源、失败原因与重试|

## 复用已有逻辑

在 `admin/src/directives` 查看指令注册，在 `admin/src/utils` 查找已有格式化和 HTTP 辅助函数。用 `useCrud` 管理请求时，切换页面后检查是否仍有旧响应更新界面。要改列或追加按钮，请看[代码示例](./columns)。

## 给设备列表加一个刷新按钮 {#device-toolbar}

以[设备列表](../frontend/list)为基础。在脚本中导入 `import { useI18n } from "vue-i18n"`，声明 `const { t } = useI18n()`。在两个语言包下给 `device.refresh` 分别添加“刷新设备”和“Refresh devices”。用以下内容替换原来的 CrudPage 标签。

```vue
<CrudPage :port="port" :permissions="permissions" page-key="asset/device"
  :add-defaults="addDefaults">
  <template #toolbar="{ reload }">
    <el-button @click="reload()">{{ t("device.refresh") }}</el-button>
  </template>
</CrudPage>
```

先搜索一个编号，再点刷新。网络面板应出现带原查询条件的列表请求。若按钮触发两次请求，检查是否又在点击事件里调用了页面实例的 `refresh()`。

| 扩展点 | 可以使用的值 | 适用场景 |
| --- | --- | --- |
| `toolbar` | `query`、`reload` | 读取当前筛选、重查列表 |
| `detail-content` | `record`、`items`、`display`、`dictionaries` | 通过授权后的展示值绘制自定义详情 |
| `form-extra` | `mode`、`values`、`errors`、`disabled` | 在保存期间禁用附加输入 |
| 实例方法 | `refresh()`、`reload()` | 分别重查数据、重新初始化整个页面 |
