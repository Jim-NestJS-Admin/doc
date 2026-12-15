# 测试与排错

## 提交前检查

在两个仓库分别执行 `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm format:check` 和 `pnpm build`。先修复第一条失败，再重跑受影响的检查。

| 位置 | 额外检查 | 用途 |
| --- | --- | --- |
| admin | `pnpm gen:api:check` | API 快照与生成物一致 |
| admin | `pnpm gen:crud-schema:check` | 检查 CRUD 元数据 |
| admin | `pnpm smoke:production` | 在构建后验证生产预览 |
| server | `pnpm test:e2e` | 在隔离库验证接口、权限与事务 |

::: warning 隔离数据
后端端到端测试会写入并清理测试数据。先设置独立的 `DB_TEST_NAME`，检查 `vitest.config.e2e.ts` 中的环境保护规则。不要使用日常开发库或生产库。
:::

## 快速定位

- **接口 401**。核对登录状态。CMS 分发检查服务端密钥、站点编码和语言。
- **接口 403**。检查当前账号、租户套餐和动作权限。必要时重新登录刷新权限。
- **数据冲突**。重新读取详情，对比版本差异后再提交。审批按钮不要自动重试已过期的操作。
- **本地可用，构建失败**。确认 Node 和 pnpm 版本，使用锁文件安装，在相同分支重新生成契约。
