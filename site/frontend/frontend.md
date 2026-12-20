# 布局、路由与多语言

从工作台进入一个新页面时，先确认它是每个登录用户都能打开的固定页面，还是按角色下发的业务菜单。

## 菜单、地址和组件怎样对上？

1. 打开 **业务模块 → 订单测试**，先在侧栏确认选中项，再看页面标题。
2. 在浏览器开发者工具的「网络」中筛选 `session/menu`，刷新。找到 `order/test`，比较路径 `/order/test` 和组件键 `order/test`。
3. 切换语言再搜索一次。确认查询框、搜索按钮和右侧工具仍能操作。服务端下发的菜单名可能保留中文。

[![侧栏选中项、页签和订单查询区的对应关系](/images/guides/frontend-zh.png)](/images/guides/frontend-zh.png)

**做完后检查**　缺少菜单时先确认响应里是否有这一项。菜单存在但没页面时，再查下文的组件注册。

## 注册一个列表页

1. 以 `order/test` 为例，查看 `admin/src/platform/navigation.ts` 中的 `navigationViews`。组件键映射到具体的懒加载组件。
2. 对照 `server/src/modules/order/test.menu.json` 的页面路径、组件键和查询权限。登录后检查 `GET /admin/session/menu` 返回的菜单树。仅注册组件无法让菜单出现。
3. 首页、个人入口和流程编辑等固定路由另查 `admin/src/router/modules/`。页面内的新增、编辑、导出分别使用生成的权限映射。

## 布局与语言验收

在 `admin/locales/zh-CN.yaml` 和 `en.yaml` 增加同名键。切到英文检查筛选区换行、弹窗标签和窄屏操作列。分别展开与折叠侧栏，确认图标居中且待办徽标没有遮挡文字。再切换深色主题，检查选中项、表格和错误提示。

页面空白时，依次核查组件键、菜单权限、路由和接口结果。只有一个账号缺菜单时优先看[角色与套餐](../permission/access)。

[按功能查找 Vue 组件](../reference/views)

## 开发示例

读取当前登录人的菜单树。下方计数只统计根节点。

在已登录的管理端项目里使用。导入放在文件顶部，调用放在异步函数或 Vue 的 `<script setup>` 中。

```ts
import { api } from '@/api/client'

const { data } = await api.sessionMenu({})
console.log(data.menus.length)
```
