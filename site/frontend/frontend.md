# 布局、路由与多语言

从工作台进入一个新页面时，先确认它是每个登录用户都能打开的固定页面，还是按角色下发的业务菜单。

## 调整工作台

点击右上角 **自定义布局**，勾选区块，用箭头调整顺序。下方 **管理快捷入口** 最多选择 9 项。选满后先取消一项，再勾选常用页面。刷新检查是否保留，点 **恢复默认布局** 可还原。浏览器按租户、账号、组织分别保存偏好。

[![工作台的访问与操作趋势、快捷入口和最近动态](/images/guides/dashboard-zh.jpg)](/images/guides/dashboard-zh.jpg)

- **今日登录人数** 按成功登录的账号去重。**今日操作次数** 统计操作日志条数，含失败请求。昨天为零时，涨跌显示数量差。点击待办、未读消息可直接处理。
- 选择 **近 7 天**、**近 30 天** 或自定义起止日期，最晚今天，最多连续 31 天。趋势和使用排行同步切换，按浏览器当前 UTC 偏移分日。顶部数字始终展示今天。两条曲线分别受对应日志权限和数据范围约束，受限指标显示短横线。
- **最近动态** 合并两类日志，同一操作人、资源和结果的一分钟内连续上传合并展示。查每次请求请点日志入口。平台账号拥有运行监控权限时，可查看 MySQL、Redis、CPU、系统内存、工作目录所在磁盘及进程运行时长。点刷新重新采样。

页面入口在 `admin/src/views/welcome/index.vue`，后端按日聚合在 `server/src/modules/system-log/service/dashboard.ts`。[给插件增加统计卡片](../modules/plugin-development#dashboard)。

## 从侧栏进入个人中心 {#account-navigation}

1. 在垂直布局中，点击面包屑左侧的按钮折叠侧栏。按 **Ctrl K**（macOS 用 **⌘ K**）可搜索当前账号能访问的菜单。
2. 点击侧栏底部头像，选择 **账号安全**。在 **第三方账号** 中查看绑定状态。需要扫码登录时，先完成[企业微信配置](../integration/wecom-login)。
3. 在 **个人资料**、**账号安全** 和 **我的授权** 之间切换。窄屏上入口移到顶部。点击 **返回工作台** 回到首页。

![个人中心选中账号安全，账号信息已隐藏](/images/guides/account-nav-zh.png)

开发时从 `admin/src/` 下这三处入手。

- `layout/components/lay-sidebar/NavVertical.vue` 组合搜索、菜单树和底部账号入口。一级行高 40px，子项 34px，展开组以竖线标出层级。
- `layout/components/lay-sidebar/components/sideIcons.ts` 把内置一级图标映射到 Lucide。添加图标时保留原菜单标识，未映射的插件图标继续走原渲染器。
- `views/system/AccountSettings.vue` 使用独立路由链接和局部选中样式。若出现浅底白字，检查是否套用了工作台菜单样式。用深蓝侧栏配浅色页面再测一次。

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

## 从已生成的接口打开设备页

先按[设备开发](../quick/prepare)选一条路线，完成后端登记和[契约同步](../backend/contracts)。在 `admin` 下运行 `pnpm dev`，使用已授权的开发账号打开设备列表。依次测试搜索、编辑后刷新、切换组织。下面四个现象可以区分路由、接口和页面配置问题。

| 现象 | 排查顺序 |
| --- | --- |
| 整个菜单缺失 | 检查租户是否启用模块、组织和角色，再看菜单响应 |
| 有菜单，打开空白 | 对照响应中的组件键、`navigationViews` 与文件名大小写，检查异步导入错误 |
| 进入页面后 403 | 对照生成的操作权限和角色授权。重新登录验证，保留服务端拒绝 |
| 找不到某个字段 | 先看接口返回及字段权限，再检查个人列设置和[页面配置](../components/page-settings) |

页面开发从[可复制的列表](./list)开始。用 [CrudPage 插槽](../components/library#device-toolbar)加按钮；请求生命周期、组织切换和退出清理见[会话手册](./session)。最后在 `admin` 运行 `pnpm typecheck`、`pnpm test` 和 `pnpm build`，用两种语言分别检查窄屏。
