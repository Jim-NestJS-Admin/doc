# 第一次在本机启动

想用整套镜像启动？请看 [Docker 部署](../deployment/docker)或 [1Panel 方案](../deployment/panel)。本篇只用容器提供 MySQL 和 Redis，方便直接调试前后端。

目标是在浏览器登录自己的测试后台，打开 **系统配置 → 字典管理**。只想先看功能可以跳到[在线练习](../system/settings)。如果同事已经给了你后台地址和账号，直接使用他们提供的租户编码登录，无需在本机初始化。

这次会启动前端、后端、MySQL 和 Redis。先看[技术栈与运行依赖](../guide/stack)，了解集成组件、端口与可选服务。

## 1. 检查工具

准备 Git、Node.js 22（至少 22.13）、pnpm 10.28.0 和带 Compose 的 Docker。启动 Docker。Windows 可以打开 Git Bash，以下命令都在同一个新建的空目录开始。

```bash
node -v
corepack enable
pnpm -v
docker compose version
```

看到 Node、pnpm 和 Docker Compose 的版本号后再继续。提示命令不存在时，先安装相应工具并重新打开终端。

## 2. 下载两个项目

```bash
git clone https://github.com/Jim-NestJS-Admin/server.git
git clone https://github.com/Jim-NestJS-Admin/admin.git
cd server
cp .env.example .env
```

这时你在 `server` 目录。`server` 提供登录、数据和权限接口。旁边的 `admin` 是浏览器里看到的前端。保留两个目录的相对位置，后续同步接口时会用到。

## 3. 设置本机环境

用编辑器打开刚复制出的 `server/.env`。有同名项就直接改原值。只在全新的本机开发环境中练习，不要覆盖已有配置。

| 找到这些名字 | 填什么 |
| --- | --- |
| `NODE_ENV`、`DB_HOST`、`REDIS_HOST` | 分别填 `development`、`127.0.0.1`、`127.0.0.1` |
| `DB_NAME` | `jim_admin_local`，初始化脚本要求使用这个库名 |
| `DB_PASSWORD`、`MYSQL_ROOT_PASSWORD`、`REDIS_PASSWORD` | 各自设置不同的随机密码，第一次启动数据库前填好 |
| `AUTH_JWT_SECRET` | 单独生成至少 32 个字符的随机字符串 |
| `AUTH_ADMIN_ORIGINS` | `http://127.0.0.1:8851`，和你稍后访问的地址一致 |
| `BOOTSTRAP_USERNAME`、`BOOTSTRAP_PASSWORD` | 取消注释或补上这两项。用户名可填 `demo_admin`，密码自行设置并妥善保存 |

**模板有两处必须改。** 把库名 `jim_admin` 改为 `jim_admin_local`，把后台来源 `http://localhost:8848` 改为 `http://127.0.0.1:8851`。使用本机 Compose 时可保留 `DB_USER=jim_admin`。数据库用户和后台登录账号分别设置。

完整初始化必须设置 `BOOTSTRAP_PASSWORD`，没有默认密码。密码至少 8 位，最多 72 字节，包含字母和数字，且不能与账号相同。构建后可用 `pnpm jim doctor` 查看 `bootstrap` 项，本机 `.env` 以外的凭据不在检查范围内。每个密码和签名密钥都单独运行一次下面的命令，分别填入生成的随机值。不要分享终端输出。

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

不要把 `.env` 提交到 Git。先保留其余服务的默认设置，完成这次登录不需要短信、AI 或 MCP。

对照下面两段检查两份文件里的普通配置。请保留上面填好的密码、密钥及其他设置，同名项只保留一份。

```dotenv [server/.env]
NODE_ENV=development
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=jim_admin_local
DB_USER=jim_admin
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
AUTH_ADMIN_ORIGINS=http://127.0.0.1:8851
```

```dotenv [admin/.env.local]
VITE_PORT=8851
VITE_ADMIN_PROXY_TARGET=http://127.0.0.1:3000
```

## 4. 在第一个终端启动服务端

```bash
docker compose --env-file .env -f deploy/docker-compose.yml up -d
docker compose --env-file .env -f deploy/docker-compose.yml ps
```

查看 `mysql` 和 `redis` 两行。如果仍在启动，稍后再执行第二条，等两项都显示 `healthy` 后再继续。

```bash
pnpm install --frozen-lockfile
pnpm bootstrap:local
pnpm start:dev
```

`bootstrap:local` 会建表、补菜单和字典，并在空库中创建开发账号。**只在首次初始化时运行**。已有账号不会因为重新执行就改密码。启动后打开 `http://127.0.0.1:3000/docs`，能看到接口文档就保持这个终端运行。

## 5. 在第二个终端启动前端

在刚才两个项目的**父目录**打开另一个终端。确认第 3 步的前端配置已保存到 `admin/.env.local`。

```bash
cd admin
pnpm install --frozen-lockfile
pnpm dev
```

打开 `http://127.0.0.1:8851`。**租户编码填 `default`**，账号和密码使用第 3 步设置的值，按页面提示填写验证码。打开个人中心，刷新后仍能看到账号，再进入 **系统配置 → 字典管理**。

登录后从头像打开个人中心。对照登录账号，不必填写姓名或保存任何资料。

[![个人资料页的登录账号和更换头像入口](/images/guides/login-zh.png)](/images/guides/login-zh.png)

## 卡在哪一步？

| 现象 | 先检查 |
| --- | --- |
| 初始化提示数据库不允许 | 检查环境、主机和库名。不要改脚本绕过本机限制 |
| 数据库连不上 | 检查容器状态、端口和首次建库时的密码。不要通过删除数据卷重试 |
| 登录页能开，验证码加载不出来 | 确认第一个终端仍在运行、接口文档可打开、代理地址正确。改前端环境变量后重启前端 |
| 提示账号或密码不对 | 检查是否自动填成了 `platform`。已有库要使用原账号，不会自动覆盖密码 |
| 登录成功，菜单不全 | 先核对租户和组织，再查[套餐和角色](../permission/access) |

下次开机只需启动容器，在 `server` 运行 `pnpm start:dev`，在 `admin` 运行 `pnpm dev`。

下一步：[试着配一个下拉框](../system/settings) · [第一次改代码](../guide/first-change)

## 从团队模板创建第二个项目

如果手头已有干净的 server 和 admin 两个仓库，可直接从 server 生成独立副本。两个仓库先提交已审核的修改。目标必须是尚不存在的同级目录。

```sh
pnpm build
pnpm jim init ../demo --modules supplier --setup
pnpm jim init ../demo --modules supplier --setup --apply
```

第一条 init 预览来源版本和模块。确认后执行第二条，在 demo 下生成两份源码、START.md、server/.env 和 admin/.env.local。密钥随机生成，初始密码只在本地配置中查看。不要上传这些文件或粘贴到对话。副本不会继承 Git 历史或原库凭据。

按 START.md 分别安装依赖。用新 Compose 项目名和空数据卷，先核对 MySQL、Redis、后端和前端的端口，修改端口时同步更新代理和允许的来源。确认是自己的隔离库后再初始化。运行 `pnpm jim readiness` 定位缺失项。详见[开发 MCP](../mcp/mcp-development)和[登录](../security/login)。

## 发布前演练

1. 在隔离环境完成迁移演练和备份恢复。执行两端类型检查、测试、构建和前端 `pnpm smoke:production`。
2. 在 server 执行 `pnpm jim release-check .env.production`，用未入库的候选配置检查 HTTPS 来源、开发开关、凭据占位符、构建入口和契约摘要。只输出失败项，不连接生产资源。
3. 启动本机隔离服务，用实际端口替换 `pnpm jim benchmark 3000` 中的 3000。健康检查预热一次，再以 8 并发发出 200 个请求。对比相同环境的失败数、P95 和 P99。另测已登录用户查询和核心单据。关闭测试进程并清理临时凭据。

通过检查后仍需人工决定发布。生产中的密钥管理、负载均衡、真实应用接收退出通知和容量评估要单独验证。
