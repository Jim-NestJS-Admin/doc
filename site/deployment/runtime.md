# 环境配置与健康检查

使用[平台管理 → 插件管理](../modules/plugins)安装签名插件。要把 NestJS 模块部署到独立进程，参阅[订单部署教程](../modules/order-service)。

部署前可用 `pnpm jim deployment` 或开发 MCP 的 `inspect_deployment` 检查 `deploy/stack/` 下的配置。启动后再查 `/health` 和业务操作。参阅[首次安装](../deployment/docker)、[分离部署](../deployment/scale)及[回退](../deployment/rollback)。

本地后台能打开，但消息没立刻刷新？先区分两件事。下面的健康检查确认后端可用。平台管理员再到 **平台管理 → 实时通信** 查看连接状态。图中的关闭状态不代表整个后端宕机。

[![实时通信关闭时的连接状态和测试按钮](/images/guides/realtime-zh.png)](/images/guides/realtime-zh.png)

## 更新已有的开发环境

先备份本机开发数据，核对 `DB_NAME` 和连接目标。初次安装见[本地启动](../guide/start)。已有开发库升级时，在 `server` 内按实际需要运行以下命令。

| 操作 | 何时使用 |
| --- | --- |
| `pnpm migration:local` | 分支新增迁移，需升级本地表结构 |
| `pnpm menus:local` | 模块增加菜单，需要同步本地菜单和权限缓存 |

重新登录检查入口。菜单同步后还要核对套餐与角色。不要对生产环境执行本地初始化命令。

## 按模块核对配置

| 目标 | 在服务端检查 |
| --- | --- |
| 后台与会员跨域 | `AUTH_ADMIN_ORIGINS`、`CORS_WEB_ORIGINS`、`CORS_APP_ORIGINS` 分别设置 |
| 开发工具 | 生产启动拒绝 `SWAGGER_ENABLED=true`、`CODEGEN_ENABLED=true` 或 `OPENAPI_EXPORT=true`。升级前移除旧开关 |
| 第三方接入 | `INTEGRATION_MASTER_KEY` 与 OAuth 主密钥分开管理 |
| 应用授权 | `OAUTH_ENABLED`、`OAUTH_ISSUER`、签名与加密密钥 |
| MCP | `MCP_ENABLED`、`MCP_ALLOWED_ORIGINS`，另查租户设置和角色准入 |

在 `server/.env.example` 查可用键。密钥留在服务端。登录和授权回调使用 HTTPS，部署到反向代理后核对实际来源和代理信任范围。

启动服务前显式设置 `NODE_ENV`。发布镜像只接受 `production`，项目文件标明生产时也不能用进程变量改成开发。在隔离构建目录完成后端构建后，运行 `node test/production-tools.mjs`，检查 CLI、开发 MCP、导出和本地初始化是否在写入前拒绝。不要使用生产凭据。`RUNTIME_ACCOUNT_PERMISSIONS` 表示 MySQL 初始化脚本类型不对或容器用户可能无法读取。

## 查看当前实例

用平台账号进入 **平台管理 → 运行监控**。页面打开时取一次数据，之后点 **刷新** 重新采样。老环境看不到菜单时，先检查本地菜单同步和角色的 `platform:monitor:info` 权限。

**业务服务** 显示当前主站的计算服务、部署目标、版本和调用数。执行一次[试算](../modules/service)后刷新。[独立 CRUD 进程](../modules/order-service)用 CLI 和测试请求另行核实。

- **进程运行时长** 随进程重启归零。经过负载均衡时，两次请求也可能落到不同实例。
- **常驻内存** 是进程占用的物理内存。堆内存显示已用和已分配大小，分母不代表主机容量。
- **数据库与 Redis** 显示本次探测结果。失败时先查对应服务和后端日志。检查耗时包含两个并行探测，不代表某条 SQL 的耗时。

### 刷新后没有数据怎么办

| 看到的提示 | 下一步 |
| --- | --- |
| Redis 或数据库旁显示「检查失败」 | 本次快照已返回。先核对采样时间，再检查对应服务是否可用。 |
| 「未能获取运行数据」 | 这次没有拿到快照。检查后台连接后点 **刷新**，不能据此判断数据库或 Redis 已停机。 |
| 「会话已切换」 | 旧快照已清空。确认当前账号和组织后点 **刷新** 重新采样。 |
| 「你没有访问此页面的权限」 | 确认是平台账号，并请管理员检查运行监控的查看权限。业务租户不能使用这个入口。 |

切换组织或收回权限后，即使上一次请求稍后才返回，也不会把旧数据填回页面。

通过生成的前端客户端读取相同快照，接入方不会收到主机名、连接信息或异常堆栈。

```ts
const { data } = await api.platformMonitorInfo({})
console.log(data.sampledAt, data.database, data.redis)
```

## 探活与重复提交

直接访问后端 `GET /health`。健康时 `status` 为 `ok`。任一已注册检查失败会返回 503，通过 `checks` 定位异常项。探活接口独立于后台 OpenAPI。

对接入幂等拦截器的写操作，同一次请求重试时复用 `Idempotency-Key`。不同业务动作使用不同的键。发生版本冲突时，重新获取数据并让用户核对差异。

## 终端练习

在本机终端执行，端口按实际后端配置调整。正常时看到 HTTP 200 和 `status` 为 `ok`。

```bash
curl -i http://127.0.0.1:3000/health
```
