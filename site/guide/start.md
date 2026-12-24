# 第一次在本机启动

目标是登录后台，打开 **系统配置 → 字典管理**，看到初始化的字典。已有项目请用[再次启动](./troubleshooting)，有账号和地址可直接登录。

## 1. 检查工具

准备 Git、Node.js 22.13+ 和 pnpm 10.28.0。本机需要 **MySQL 8 和 Redis**。已有服务请先启动，在 MySQL 准备独立空库 `jim_admin_local`，使用仅在该库有迁移（建表、修改表结构和管理索引）及读写权限的开发账号，MySQL 密码不能为空。还没有服务也可以在第 3 步选择 Docker。

## 2. 下载两个项目

在一个新目录中打开终端，依次执行。

```bash
git clone https://github.com/Jim-NestJS-Admin/server.git
git clone https://github.com/Jim-NestJS-Admin/admin.git
cd server
pnpm install --frozen-lockfile
```

## 3. 设置本机环境

留在 `server` 目录。**以下两种方式只选一种。** 直接从源码使用本页命令前，请确认 `server/package.json` 已包含 `setup:local`。使用 v1.0.0 发布包请展开下方手动配置。

::: code-group
```bash [已有 MySQL 和 Redis]
pnpm setup:local
```

```bash [用 Docker 新建两项服务]
pnpm setup:local --compose
docker compose -p jim-first-dev --env-file .env -f deploy/docker-compose.yml up -d --wait
```
:::

- **已有服务**　按提示输入 MySQL 端口、用户名、密码和 Redis 端口、密码。回车接受默认值，密码不回显。向导只连接 `127.0.0.1`，确认能访问空库且 Redis 响应 PING 后写入配置。
- **Docker**　需要已启动的 Docker 和 Compose v2。请使用未占用的 3306、6379 端口及从未用过的项目名。第一条命令离线生成随机凭据，第二条命令启动服务并等待就绪。旧数据卷不能用新密码重新初始化。

看到已创建 `server/.env` 和 `admin/.env.local` 即表示配置完成。前端代理、安全密钥和初始密码已经准备好。请勿上传或分享这两个文件。

::: details v1.0.0 手动配置，或已有配置需要核对

旧版本使用新 Docker 卷时，保留 `DB_USER=jim_admin`，为 `DB_PASSWORD`、`REDIS_PASSWORD` 和 `MYSQL_ROOT_PASSWORD` 各生成一个不同的随机密码。完成下方配置后，只运行上方 Docker 页签第二条命令启动依赖。
在全新源码目录复制 `server/.env.example` 为 `server/.env`。已有文件先检查，保留原有密钥。使用本机服务时按下面的表格修改。

| 配置项 | 本地设置 |
|---|---|
| `NODE_ENV`、`PORT` | `development`、`3000` |
| `DB_HOST`、`DB_PORT`、`DB_NAME` | `127.0.0.1`、`3306`、`jim_admin_local` |
| `DB_USER`、`DB_PASSWORD` | 已有开发库账号、密码 |
| `REDIS_HOST`、`REDIS_PORT`、`REDIS_PASSWORD` | `127.0.0.1`、`6379`、实际密码，无密码留空 |
| `AUTH_ADMIN_ORIGINS` | `http://127.0.0.1:8851` |
| `AUTH_JWT_SECRET`、`AUTH_TOTP_KEY` | 各用独立的 64 位随机十六进制字符串 |
| `BOOTSTRAP_USERNAME`、`BOOTSTRAP_PASSWORD` | 取消注释，账号填 `admin`，密码另行生成 |

每次执行以下命令生成一个值。管理员密码需同时包含字母和数字，长度 8 到 72 字节。请保管好终端输出。

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

创建 `admin/.env.local`，填入以下两行。

```dotenv
VITE_PORT=8851
VITE_ADMIN_PROXY_TARGET=http://127.0.0.1:3000
```
:::

## 4. 启动服务端

确认目标是自己的本机开发空库。第一条命令**仅首次执行**，会建表、导入菜单和字典，并创建管理员账号。

```bash
pnpm bootstrap:local
pnpm start:dev
```

打开 [接口文档](http://127.0.0.1:3000/docs) 确认后端已启动，保留此终端。

## 5. 启动前端

在 `server` 和 `admin` 的父目录打开另一个终端。

```bash
cd admin
pnpm install --frozen-lockfile
pnpm dev
```

打开 [本地后台](http://127.0.0.1:8851)，默认租户留空，输入 **admin**、`server/.env` 中的 `BOOTSTRAP_PASSWORD` 和 **4 位图片验证码**（不区分大小写，点图换一张）。首次启动无需动态码。看到工作台就成功了。

[![个人资料页的登录账号和更换头像入口](/images/guides/login-zh.png)](/images/guides/login-zh.png)

下一步可以[安装 Skills](../skills/catalog)、[连接开发 MCP](../dev-mcp/connect)，或[选择一种方法开发设备管理](../quick/prepare)。

## 疑问解答

| 现象 | 怎么办 |
|---|---|
| 提示已有配置 | 向导不会覆盖文件。若已初始化，直接[再次启动](./troubleshooting)。若缺少一端，按第 3 步手动补齐 |
| MySQL 或 Redis 检查失败 | 确认本机服务、端口和账号权限。只在使用 Docker 时检查容器，保留原数据卷 |
| 进程环境覆盖配置 | 在未预设数据库、Redis 或认证配置的开发终端重试 |
| 验证码未加载 | 检查后端接口文档及前端代理。改前端配置后重启前端 |
| 登录失败 | 确认租户为 `default`。已有账号不会因重复初始化而重置密码 |

::: details 进阶操作 · 导出独立项目与发布前演练

## 从团队模板创建第二个项目

如果手头已有干净的 server 和 admin 两个仓库，可直接从 server 生成独立副本。两个仓库先提交已审核的修改。目标必须是尚不存在的同级目录。

```sh
pnpm build
pnpm jim init ../demo --modules supplier --setup
pnpm jim init ../demo --modules supplier --setup --apply
```

确认来源版本、模块和目标目录后再执行带 `--apply` 的命令。新项目会生成 `server/.env` 和 `admin/.env.local`，请勿分享或提交。

留在原来的 `server` 目录，进入新项目安装依赖。

```bash
cd ../demo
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

## 发布前演练

1. 在隔离环境完成迁移演练和备份恢复。执行两端类型检查、测试、构建和前端 `pnpm smoke:production`。
2. 在 server 执行 `pnpm jim release-check .env.production`，用未入库的候选配置检查 HTTPS 来源、开发开关、凭据占位符、构建入口和契约摘要。只输出失败项，不连接生产资源。
3. 启动本机隔离服务，用实际端口替换 `pnpm jim benchmark 3000` 中的 3000。健康检查预热一次，再以 8 并发发出 200 个请求。对比相同环境的失败数、P95 和 P99。另测已登录用户查询和核心单据。关闭测试进程并清理临时凭据。

通过检查后仍需人工决定发布。生产中的密钥管理、负载均衡、真实应用接收退出通知和容量评估要单独验证。
:::
