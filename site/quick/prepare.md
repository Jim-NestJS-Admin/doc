# 5.1 开发前准备

**已经能登录本地后台？** 如果是独立练习项目，还没创建过 `asset/device`，保存两端改动，按 `Ctrl+C` 停止开发服务，任选一种方式开始。

## 选择做法 {#paths}

<span id="选择做法"></span>

- **[AI 开发 →](./assistant)** 让 Agent 先给方案，再预览代码。
- [生成器开发 →](./generate) 填写字段，生成接口和页面。
- [手动开发 →](./manual) 从实体开始，自己写接口和页面。

三种方式都做一个能按编号搜索、能启停的设备台账。完成后用下方清单验收。

还没启动过项目？[先在本地登录](../guide/start)。

::: details 想重做一遍？新建独立练习项目

停止原项目的开发服务，留出 3000 和 8851 端口。确认原来的两个仓库干净，服务端为 `NODE_ENV=development`。在两个仓库的父目录执行前三行，确认目标 `lab` 不存在且模块正确，再执行最后一行。

```bash
cd server
pnpm build
pnpm jim init ../lab --modules member,supplier,order --setup
pnpm jim init ../lab --modules member,supplier,order --setup --apply
```

留在原来的 `server` 目录，进入新项目安装依赖。

```bash
cd ../lab
git -C server init
git -C admin init
pnpm --dir admin install --frozen-lockfile
cd server
pnpm install --frozen-lockfile
pnpm build
```

在新项目的 `server/.env` 填入独立 MySQL 的 `DB_PORT`、`DB_USER`、`DB_PASSWORD` 和独立 Redis 的 `REDIS_PORT`、`REDIS_PASSWORD`。保留自动生成的密钥。

在新项目的 `server` 和 `admin` 分别用 Git 保存首次提交。提交前检查文件清单，排除本地配置、日志和依赖。

确认新实例里的 `jim_admin_local` 是空库，运行 `pnpm jim doctor --live`。只有 `mysql`、`redis`、`bootstrap.credentials` 都通过，才执行一次 `pnpm bootstrap:local`。

在新项目的 `server` 运行 `pnpm start:dev`，另在 `admin` 运行 `pnpm dev`。打开[本地后台](http://127.0.0.1:8851)，用租户 `default`、账号 `admin` 和新 `server/.env` 中的 `BOOTSTRAP_PASSWORD` 登录。成功后停掉两端，选上面任一方式开始。
:::

## 三种方式共同验收 {#verify}

完成[登记与授权](./manual#install)后，登录测试租户。记录开发路径、代码版本、预期与实际结果。仅用合成数据。

| 操作 | 预期结果 |
| --- | --- |
| 新增 `DEV-002` 保留默认开启，新增 `DEV-003` 手动关闭 | 按编号、名称可搜索，第二台改名并刷新后仍为关闭 |
| 同租户和另一个获准测试的租户分别再建 `DEV-002` | 本租户拒绝重复，另一租户允许使用相同编号且看不到前者 |
| 删除并恢复 `DEV-003` | 回收站可见已删除版本，恢复后名称和开关保留 |
| 切换到仅有列表、详情权限的角色 | 没有编辑按钮，获准测试更新接口时也应被拒 |
| 中英文分别在桌面和窄屏打开 | 搜索、表单和行操作可用，自定义标签另行登记翻译 |

### 停用和恢复演示模块

在 `server` 先核对模块键和依赖，预览影响。

```bash
pnpm jim discover
pnpm jim sync --module asset/device --state disabled
```

仅在练习副本确认后，为第二条命令追加 `--apply DIGEST`，把 `DIGEST` 换成预览摘要。重新构建并启动两端。确认菜单消失、操作不可用、系统配置仍能打开。改用 `enabled` 重新预览，使用新摘要恢复，复查授权及 `DEV-002` 数据。停用保留数据，详见[模块生命周期](../modules/lifecycle)。
