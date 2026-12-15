# 在本地启动项目

需要 Node.js 22、pnpm 10 和 Docker。前后端是两个仓库。放在同一级目录，前端生成器就能直接读到后端的接口文件。以下命令在 Bash 中执行。

## 准备代码

```bash
corepack enable
git clone https://github.com/Jim-NestJS-Admin/server.git
git clone https://github.com/Jim-NestJS-Admin/admin.git
cd server
cp .env.example .env
```

## 启动后端

只在全新的本机开发环境运行初始化。将 `DB_NAME` 设为 `jim_admin_local`，为 MySQL、Redis 和 `AUTH_JWT_SECRET` 分别配置独立随机值。将 `AUTH_ADMIN_ORIGINS` 设为 `http://127.0.0.1:8851`。不要把环境文件提交到 Git。

```bash
docker compose --env-file .env -f deploy/docker-compose.yml up -d
pnpm install --frozen-lockfile
pnpm bootstrap:local
pnpm start:dev
```

初始化会执行迁移、写入基础数据和创建本机管理员。默认开发 API 文档在 `http://127.0.0.1:3000/docs`。自定义端口时同步修改下方代理地址。

## 启动管理端

另开终端，进入 `admin`，在 `.env.local` 中设置 `VITE_ADMIN_PROXY_TARGET=http://127.0.0.1:3000`。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开 `http://127.0.0.1:8851`。用初始化的开发账号登录并修改初始密码。能加载个人中心且刷新后会话正常，说明代理与认证已连通。接下来可以[跟踪一次请求](./architecture)。
