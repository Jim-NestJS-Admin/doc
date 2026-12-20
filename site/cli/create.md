# 按需创建项目

如果你要交付多个独立后台，先决定启用哪些业务，再生成项目。以下示例保留文件中心、会员和供应商。会员依赖 CMS，预览里应当自动出现 `cms`。

## 先看计划

在并排检出 server 和 admin 后，按[本地启动](../guide/start)安装依赖。在 server 中运行以下命令。

```bash
pnpm build
pnpm jim modules "member,supplier"
pnpm jim init ../my-erp --modules "member,supplier" --setup
```

检查目标目录、`selected`、依赖顺序和源仓库状态。目录必须尚不存在且位于两个源仓库外。计划应为 `created: false`。不带 `--modules` 时保留文件中心。

## 创建和复核

确认源代码已提交、目标无误后再执行。

```bash
pnpm jim init ../my-erp --modules "member,supplier" --setup --apply
cd ../my-erp
```

打开 `START.md`，核对 `jim-project.json`，再按新项目指引构建并运行 `pnpm jim doctor`。独立副本保留完整源码和公共迁移，启用范围取决于模块组合。原仓 Git 历史和环境凭据不会导出。新生成的本地配置仅用于开发。

已有项目请用[模块生命周期](../modules/lifecycle)，不要覆盖目录。
