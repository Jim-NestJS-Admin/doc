# 布局、路由与多语言

从工作台进入一个新页面时，先确认它是每个登录用户都能打开的固定页面，还是按角色下发的业务菜单。

## 注册一个列表页

1. 以 `order/test` 为例，查看 `admin/src/platform/navigation.ts` 中的 `navigationViews`。组件键映射到具体的懒加载组件。
2. 对照 `server/src/modules/order/test.menu.json` 的页面路径、组件键和查询权限。登录后检查 `GET /admin/session/menu` 返回的菜单树。仅注册组件无法让菜单出现。
3. 首页、个人入口和流程编辑等固定路由另查 `admin/src/router/modules/`。页面内的新增、编辑、导出分别使用生成的权限映射。

## 布局与语言验收

在 `admin/locales/zh-CN.yaml` 和 `en.yaml` 增加同名键。切到英文检查筛选区换行、弹窗标签和窄屏操作列。分别展开与折叠侧栏，确认图标居中且待办徽标没有遮挡文字。再切换深色主题，检查选中项、表格和错误提示。

页面空白时，依次核查组件键、菜单权限、路由和接口结果。只有一个账号缺菜单时优先看[角色与套餐](./access)。

[按功能查找 Vue 组件](./views)
