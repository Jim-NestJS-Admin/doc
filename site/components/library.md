# 组件选择与扩展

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
