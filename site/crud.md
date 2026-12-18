# 开发 CRUD 模块

先沿着已有的站点管理模块走一遍。在 `server/src/modules/cms` 中，站点字段、可查询列、业务校验和接口分别有明确的入口。

先打开 **业务模块 → 订单测试 → 新增**，单价填 `50`，数量填 `12`，观察订单编码的提示后取消。若显示「请先绑定编码规则」，先看[编码规则](./numbering)。练习查询不需要创建订单。

[![订单数量、单价与自动编码提示](/images/guides/order-form-zh.png)](/images/guides/order-form-zh.png)

## 定义资源

1. 参照 `entity/cms.entity.ts` 的 `CmsSite`。实体继承 `BaseEntity`，用 `@CrudField` 标明可写场景和表单规则，用校验器限定长度和格式。涉及唯一值时设计租户范围的唯一索引。
2. 在模块中注册实体和服务，参照 `service/cms.service.ts` 处理跨字段校验。例如默认语言必须在支持语言集合中。
3. 在 `controller/admin/cms.controller.ts` 声明允许的动作和关键词。下面是站点资源的写法。

```ts
@CrudController({
  prefix: 'cms/site',
  label: '站点管理',
  entity: CmsSite,
  service: CmsSiteService,
  api: ['page', 'info', 'add', 'update', 'delete'],
  pageQuery: { keyWords: ['code', 'name', 'timezone', 'defaultLocale'] },
})
```

## 连接页面

[同步接口](./contracts) 后，参考 `admin/src/views/cms/site.vue`。简单资源沿用通用 CRUD。需要左树、语言切换或组合多个查询时，参考 `cms/content.vue` 的 `CrudPort`，将查询适配成 `rows` 和 `totalRows`。详情可用 `CrudRecordDetails`，只传当前用户有权查看的字段。

## 窄屏和左右布局

把右侧表格区域拖窄到 640 像素以下。有两项以上默认操作时，点击行内 **操作**，选择查看、编辑或删除。删除仍需确认。只有一项操作时可直接点击。手机布局也使用同一规则。

空间允许时，**操作** 菜单固定在表格右侧。滚动到原行离开可视区域时，菜单自动关闭。若面板窄到无法保留 160 像素的数据区和滚动条，可横向滚动到最右侧操作。

普通表格和虚拟表格共用列宽计算。没有手动指定宽度时，根据字段类型、标题和排序图标预留空间。专用业务按钮沿用 `row-actions` 和 `rowActionsWidth`，不会被自动折叠。

树表格批量删除会检查所选子节点。若任意一行被业务规则锁定，请先取消勾选该行。确认期间列表刷新、组织切换或删除权限失效，旧确认不会提交。请核对当前列表后重新操作。

## 直接修改字典项排序

在「字典管理」左侧选择一个业务字典，找到右侧要调整的字典项。点「排序」列的数字或铅笔，输入 0 到 1000000 之间的整数，按 Enter 或点击「保存」。例如，把 0 改成 10 后，列表会按当前查询重新加载。想放弃改动，按 Esc 或点击「取消」。

[![快速修改排序，使用组件验收页演示](/images/guides/crud-rank-zh.png)](/images/guides/crud-rank-zh.png)

**看不到铅笔？** 检查当前角色的修改权限、排序字段的写权限和这条记录的只读状态。遇到版本冲突时，先刷新确认最新排序，再决定是否修改。

### 在另一个列表启用

仅给接受单字段更新、排序范围相同的列表设置 `rank-field`。组件默认关闭此功能。普通表和虚拟表共用这个入口，树表和主子表继续使用完整编辑表单。

```vue
<CrudPage
  :port="port"
  :permissions="definition.permissions"
  page-key="system/dict-item"
  rank-field="rank"
/>
```

参考 `admin/src/views/system/SystemPage.vue`。保存时沿用现有更新接口，携带记录 ID、版本和幂等键，数据部分只提交 `{ rank: 10 }`。字典类型仅在新增时指定。

## 验收

用两个租户分别创建同编码资源，验证各自只能看到自己的数据。再用只读账号检查新增按钮、详情字段和直接调用写接口的结果。

## 用订单测试模块验证查询

参照 `admin/src/views/order/test/index.vue` 和 `server/src/modules/order`。订单号支持关键词，单价、数量和状态可按等于筛选。用当前账号查询第一批记录。

```ts
import { api } from '@/api/client'

const { data } = await api.orderTestPage({
  body: { keyword: 'DEMO', page: 1, size: 20 }
})
const { list, total } = data
```

把 `DEMO` 换成测试订单号的一部分。快速搜索后从工具栏打开高级查询，核对组合条件与分页总数。检查列表、详情和导出的字段是否遵守同一授权。左右布局切换树节点时重置页码和勾选项，启用虚拟表格的页面还要验证滚动后行操作指向正确的记录。

[订单接口和权限](./api#crud) · [代码生成与模块配置](./codegen)

## 树表、主子表和并发编辑

- **树表**适合栏目等有上下级的资源。测试把父节点移动到其子孙节点下，再尝试删除仍有下级的节点，确认两种操作都会被拒绝。
- **主子表**通过主表一次提交。`children` 中每个子表用 `added` 传带唯一 `clientId` 的新行，`updated` 传带 `id` 的修改行和变化的值，`deleted` 传要删除的编号。新建主表时只能传 `added`。参考 `server/src/core/crud/crud-children.ts`。
- **并发编辑**时，即使只改明细也要带主表 `version`。冲突时重新读取数据后再编辑。批量写入可在隔离环境中加入一条无权操作的测试记录，确认没有部分写入。

这些能力需要资源声明支持。上面的订单测试示例使用单表。

下一步：[让 MCP 客户端查询这个资源](./mcp-development)，检查同一角色在后台和助手里看到的字段。

## 排查列表与详情差异

打开用户管理，选择组织，按账号搜索后点重置。组织范围应保留。切换到详情，用只读账号检查隐藏字段不会再次出现。

- 查询状态在 `useCrudQuery`。快捷筛选要同时满足可筛选和字段可见的条件。
- `useCrudTable` 为表格计算排序、虚拟列和固定操作区。窄屏下还要验证菜单折叠。
- `useCrudDetails` 基于表单和列表列去重，调用 readCell 过滤不可见项。服务端仍需执行字段权限。
