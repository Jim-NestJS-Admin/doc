# 项目与更新

## v1.0.0

四仓配套使用 **v1.0.0**。[后端](https://github.com/Jim-NestJS-Admin/server)包含 CLI 和 MCP 工具，配合相同版本的[前端](https://github.com/Jim-NestJS-Admin/admin)、[Skills](https://github.com/Jim-NestJS-Admin/skills) 和[文档](https://github.com/Jim-NestJS-Admin/doc)使用。前后端与文档查 package.json 的 `version`，Skills 查 `VERSION` 文件。前端所用的 Pure Admin 上游版本为 6.2.0。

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
