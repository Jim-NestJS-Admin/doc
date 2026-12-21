# 项目与更新

## 配套版本与升级检查

以下提交可以配套使用。已有项目先备份再升级，新项目从[最小工程](../cli/create)开始。

[admin `b589169`](https://github.com/Jim-NestJS-Admin/admin/commit/b589169e9dfe414ebcde4e66ae51f347d5c0cbdc) · [server `92c6f38`](https://github.com/Jim-NestJS-Admin/server/commit/92c6f3807cd72a28ce91f808ac40ed47d2724b7b) · [skills `57c3a3d`](https://github.com/Jim-NestJS-Admin/skills/commit/57c3a3ddaf7a52d1f4761070f66cde0d9454eb4d) · [doc `3343493`](https://github.com/Jim-NestJS-Admin/doc/commit/3343493cde1e3f49d11f811d417826406198a778)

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
