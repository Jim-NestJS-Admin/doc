# Docker 单机部署

目标是在一台 Linux 主机上通过 HTTPS 提供后台。Nginx 托管前端，转发 API 和长连接。默认一个 NestJS 进程同时提供 HTTP 与后台任务，MySQL、Redis 和私有文件各有独立卷。原有 [Node 单机入口](../guide/start)保留。

::: warning 交付状态
已验证单机启动与恢复、[1Panel 界面升级](../deployment/panel)和[应用虚拟机故障接管](../deployment/scale)。数据库与队列采用受控切换。物理宿主机宕机和不兼容表结构变更仍需单独验证。
:::

## 准备一个空环境

使用具备 x86-64-v2 指令的 amd64 环境运行本次验证的 MySQL 8.4 镜像。若看到 `CPU does not support x86-64-v2`，在虚拟化层核对 CPU 特性。构建前端时保留仓库内 `patches/`。

并排检出同一批次的 `server/` 和 `admin/`，记录两个完整提交号。使用 Docker Engine、Compose v2 或以上及 Node 22.13+。在 server 目录执行。已有业务库先读[升级说明](../deployment/rollback)，不要使用首次初始化。

```bash
docker compose version
chmod 0644 deploy/stack/runtime-user.sh
node deploy/stack/configure.mjs https://admin.example.org:8443 release-1
mkdir -p deploy/stack/tls
```

替换域名、端口与唯一版本号。生成器只创建新的 `deploy/stack/.env`。保护此文件，将证书链和对应私钥放在 `deploy/stack/tls/fullchain.pem` 和 `privkey.pem`。限制私钥读权限。不要提交这些文件。默认监听 `127.0.0.1:8443`，可通过隧道或[1Panel 反代](../deployment/panel)访问。如需外部直连，设置 `JIM_BIND` 为经批准的接口地址，核对防火墙及 `PUBLIC_ORIGIN`。

## 构建和首次启动

```bash
stack() { docker compose --env-file deploy/stack/.env -f deploy/stack/docker-compose.yml "$@"; }
stack config --quiet
stack build api web
stack up --no-build -d --wait --wait-timeout 240
stack ps -a
```

保持同一个终端，后续命令复用 `stack`。首次 `JIM_MODE=init` 仅为空库创建账号。数据服务健康后，`migrate` 取得迁移锁，成功退出才允许应用启动。初始化失败请停下排查，切勿删卷重试。

| 租户 | 账号 | 初始凭据变量 |
| --- | --- | --- |
| default | admin | BOOTSTRAP_PASSWORD |
| platform | admin | PLATFORM_PASSWORD |

分别登录并改密，保存必要的密钥备份。移除两项初始密码，切换 `JIM_MODE=upgrade`，重建迁移任务并确认旧密码无效。开发生成器与演示租户默认不启用。

### 数据库和开发工具隔离

新空库由 MySQL 入口创建 `jim_runtime`。API 与 Worker 使用独立的 `RUNTIME_DB_PASSWORD`，仅获得 `jim_admin` 库的 SELECT、INSERT、UPDATE、DELETE。迁移任务保留 `jim_app` 和 `DB_PASSWORD`，不要把迁移凭据交给应用。已有卷先读[账号升级](../deployment/rollback)。生产环境不装配订单测试入口，旧库保留迁移记录。`/docs` 和未注册的开发 API 应返回 404。

## 验收和排错

```bash
stack ps -a
stack logs --tail=50 migrate
curl -fsS https://admin.example.org:8443/health
```

已构建后端时可在源码目录运行 `pnpm jim deployment`，开发 MCP 使用 `inspect_deployment`。诊断检查配置、证书域名与私钥匹配，不连接 Docker。只共享脱敏后的错误码。实际验收还要登录、刷新深链接、上传下载、开启实时通信后检查 WebSocket、退出并验证旧会话拒绝。

`502` 先查 API 健康和服务名解析。登录被拒先核对外部 HTTPS 地址与端口。证书轮换后测试配置并重载 Nginx。脚本默认未开启 OAuth 和业务 MCP，按[授权指南](../oauth/oauth)单独配置。

## 页面没有进入登录界面

检查浏览器对 `/platform-config.json` 的请求。预期 HTTP 200 且返回带 `Title` 的 JSON。返回 HTML 表示被页面路由兜底，403 时检查镜像中文件是否继承了构建机的 0600 权限。用更新后的 `admin/Dockerfile` 重建前端镜像。只为公开构建产物配置读取权限，禁止放宽私钥、环境文件或私有附件目录的权限。
