# Skills 开发手册

从 [Skills 仓库](https://github.com/Jim-NestJS-Admin/skills) 的 `skills/<name>/SKILL.md` 读取当前版本的步骤和参考文件。先按任务选入口，避免把全部规范堆进一次请求。

| 要做什么 | 先读 |
| --- | --- |
| 新项目与交付 | jim-project · jim-testing |
| 接口与页面 | jim-backend · jim-frontend · jim-crud |
| 授权与审查 | jim-permission · jim-security · jim-code-review |
| 单据和流程 | jim-approval · jim-workflow |
| 建站与多端 | jim-cms · jim-member |
| AI 接入 | jim-mcp |

## 一次交付前检查

让助手读取 jim-project 和 jim-testing，报告当前模块、待执行迁移和验证缺口，再对照下列本地命令。

```bash
pnpm jim doctor
pnpm jim runtime
pnpm jim deployment
```

最后一项仅检查 Docker 文件和证书。没有启动过镜像时，保留 `runtimeVerified: false`。参阅[单机部署](../deployment/docker)。
