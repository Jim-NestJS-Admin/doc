# 项目与更新

## v1.1.0

**2026 年 12 月 24 日 · 插件化与开发体验升级**

- [工作台](../frontend/frontend)展示登录与操作趋势、待办和未读消息，可调整布局并添加[插件统计卡片](../modules/plugin-development#dashboard)。从侧栏底部头像进入[个人中心](../frontend/frontend#account-navigation)。
- [第三方登录](../integration/integrations#social-login)移至 **应用与授权**，与消息接入分开。平台租户支持[企业微信扫码](../integration/wecom-login)，业务租户还可配置钉钉和飞书。
- [上传策略](../system/files#upload-policy)支持按租户设置大小和格式。在文件管理主区域拖放文件，右下角可[暂停、续传或追加文件](../system/files#resume)。[预览](../system/files#viewer)单独校验，支持上传的文件可能仅允许授权下载。
- [快速启动](../guide/start)支持自动生成本地配置。试试[同一个模块的三种开发方式](../quick/prepare)。
- [插件管理](../modules/plugins)支持上传签名包、安装、启停、在线升级、回滚和卸载。用 CLI 或生成器[开发插件](../modules/plugin-development)，开发 MCP 可离线检查公开声明。
- [订单模块独立部署](../modules/order-service)。用生成器或 `@JimModule` 声明业务模块，共享 MySQL 和 Redis，修改部署配置后重启主站。
- [分布式部署](../deployment/scale)介绍同机扩容和跨主机配置。单进程仍为默认。独立模块改用有上限的连接池，并复用已校验的路由清单。
- 移除平台内置 AI 菜单和接口。外部 Agent 可继续使用 Skills、[开发 MCP](../dev-mcp/connect)和业务 MCP。[输入 Token 对照](../ai-development/usage)只统计一次指南查询，未测完整开发任务的节省率。

### 从 v1.0.0 升级

先完成在途上传，停写并备份数据库、Redis、私有文件和运行配置。按[升级与回退](../deployment/rollback#v110)顺序执行两项迁移，分别扩展文件 MIME 列和创建上传策略表。旧库保留原 AI 数据，升级前请检查自定义客户端是否依赖已移除的接口。

先升级服务端，再配套更新管理端与 Skills。核对运行监控的 `services` 字段，重新导出和生成自定义 API 客户端。保留单体时无需新建模块清单。若启用独立进程，先检查权限和幂等键，再重启主站验证。代码回滚不会撤销已提交的订单。

### 下载 v1.1.0 配套源码

使用 `jim init` 时请克隆配套仓库，保留 Git 历史。

| 发布说明 | 源码 |
| --- | --- |
| [server v1.1.0](https://github.com/Jim-NestJS-Admin/server/releases/tag/v1.1.0) | [ZIP](https://github.com/Jim-NestJS-Admin/server/archive/refs/tags/v1.1.0.zip) |
| [admin v1.1.0](https://github.com/Jim-NestJS-Admin/admin/releases/tag/v1.1.0) | [ZIP](https://github.com/Jim-NestJS-Admin/admin/archive/refs/tags/v1.1.0.zip) |
| [skills v1.1.0](https://github.com/Jim-NestJS-Admin/skills/releases/tag/v1.1.0) | [ZIP](https://github.com/Jim-NestJS-Admin/skills/archive/refs/tags/v1.1.0.zip) |
| [doc v1.1.0](https://github.com/Jim-NestJS-Admin/doc/releases/tag/v1.1.0) | [ZIP](https://github.com/Jim-NestJS-Admin/doc/archive/refs/tags/v1.1.0.zip) |

## v1.0.0

**2026 年 12 月 21 日 · 首个稳定版** · [完整发布说明](https://github.com/Jim-NestJS-Admin/server/releases/tag/v1.0.0)

用 CLI 创建多租户后台，按需装配业务模块。跟着[设备台账教程](../quick/prepare)体验手写、生成器和 AI 三条开发路线。[开发 MCP](../dev-mcp/connect) 连接本地代码，[业务 MCP](../mcp/mcp) 访问已授权的业务资源。

### 下载配套源码

四个仓库使用同一标签。ZIP 适合查看源码。要用 `jim init` 创建项目，请用 Git 克隆前后端，保留提交历史。首版未提供公共容器镜像或 npm 包。

| 仓库 | 发布说明 | 对应提交 | 源码 |
| --- | --- | --- | --- |
| 后端、CLI 与 MCP | [server v1.0.0](https://github.com/Jim-NestJS-Admin/server/releases/tag/v1.0.0) | [`b25fc0e`](https://github.com/Jim-NestJS-Admin/server/commit/b25fc0e3ea6ad9e034efb8d1715e9396464e9679) | [ZIP](https://github.com/Jim-NestJS-Admin/server/archive/refs/tags/v1.0.0.zip) |
| 管理端 | [admin v1.0.0](https://github.com/Jim-NestJS-Admin/admin/releases/tag/v1.0.0) | [`8595e64`](https://github.com/Jim-NestJS-Admin/admin/commit/8595e64480857f7c842c633a68b6549319699ba1) | [ZIP](https://github.com/Jim-NestJS-Admin/admin/archive/refs/tags/v1.0.0.zip) |
| Agent 技能 | [skills v1.0.0](https://github.com/Jim-NestJS-Admin/skills/releases/tag/v1.0.0) | [`6851334`](https://github.com/Jim-NestJS-Admin/skills/commit/68513348b15e3a48075b260cecbdf6f4372f74b1) | [ZIP](https://github.com/Jim-NestJS-Admin/skills/archive/refs/tags/v1.0.0.zip) |
| 中英文文档 | [doc v1.0.0](https://github.com/Jim-NestJS-Admin/doc/releases/tag/v1.0.0) | [`fb99434`](https://github.com/Jim-NestJS-Admin/doc/commit/fb99434638ad7e6f508982e28800d82d2d8ad2e4) | [ZIP](https://github.com/Jim-NestJS-Admin/doc/archive/refs/tags/v1.0.0.zip) |

```bash
git clone --branch v1.0.0 https://github.com/Jim-NestJS-Admin/server.git
git clone --branch v1.0.0 https://github.com/Jim-NestJS-Admin/admin.git
```

按标签克隆会停留在指定提交，继续开发前请先创建本地分支。需要复现当时的操作时，请查阅[该版本的文档快照](https://github.com/Jim-NestJS-Admin/doc/tree/v1.0.0/site)。前后端与文档查 package.json 的 `version`，Skills 查 `VERSION` 文件。前端基于 Pure Admin 6.2.0。

### 升级与回退

新项目从[最小工程](../cli/create)开始。已有项目先备份，在隔离开发副本中运行 `pnpm jim doctor --live` 检查数据库访问和遗漏的迁移。重新生成客户端前先检查手改差异，确认 `note?: string | null` 等可空字段仍保留标量类型。仅调整版本号无需新增迁移。

[许可说明](https://github.com/Jim-NestJS-Admin/doc/blob/main/LICENSE.md) · 原创文档采用 CC BY 4.0，原创代码示例采用 MIT，第三方材料保留原许可。

- **生成器**　命令行预览和写入支持 `--lang en`，开发 MCP 支持 `"lang": "en"`。切换语言后重新预览，手工改动仍受保护。
- **角色**　新增角色省略 `enabled` 时默认启用，省略 `customOrgIds` 时按空数组处理。自定义数据范围仍须指定组织。
- **运行方式**　保留[单进程](../guide/start)、[单机 Docker](../deployment/docker) 与 [1Panel 路径编排](../deployment/panel)。多实例的故障边界见[扩容指南](../deployment/scale)。

自行构建时，请记录两端的镜像标签和实际镜像 ID。升级前停写，同步备份数据库、队列和私有附件，并单独保管密钥。升级后核对迁移顺序、原有会话、附件读取和任务重试。仅当旧程序兼容升级后的结构时才单独回退镜像。否则按[恢复步骤](../deployment/rollback)将同一备份点的三个卷恢复到隔离项目。

## 部署与设备管理教程

新项目可以[检查面板卷归属](../deployment/panel)和[配置双上游](../deployment/proxy)。客户端可按[刷新令牌撤权步骤](../oauth/oauth)复测。新生成页面沿用开关默认值。存量项目先对照[设备页面](../frontend/list)检查手工改动再合入。

## 版本与兼容性

本版增加独立的 Docker 部署配置、一次性迁移入口和离线检查。单机 Node 启动方式保留。新手册保留旧网址跳转和章节锚点。

固定前后端提交和镜像版本，逐项核对[升级与回退](../deployment/rollback)。运行状态见[多实例部署](../deployment/scale)。

## 仓库与反馈

[Server](https://github.com/Jim-NestJS-Admin/server) · [Admin](https://github.com/Jim-NestJS-Admin/admin) · [Skills](https://github.com/Jim-NestJS-Admin/skills) · [Docs](https://github.com/Jim-NestJS-Admin/doc)

报告问题时附版本、运行方式、最小复现步骤和脱敏日志。使用及分发前查阅各仓库的 LICENSE。
