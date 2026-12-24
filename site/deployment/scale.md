# 分布式部署与多实例

**订单访问量变大，API 处理不过来时可以增加实例。** 想单独更新订单代码，走[独立部署业务模块](../modules/order-service)。两者可以一起用。

| 场景 | 怎么做 | 如何验收 |
| --- | --- | --- |
| 一台机器先跑起来 | [单机部署](./docker)，保留 `all` | 登录、上传、后台任务都可用 |
| 一台机器分担工作 | [启动 2 个 API 和 2 个 Worker](#split) | 看到 4 个运行中的应用容器，任务只执行一次 |
| 两台机器分担流量 | [在 A、B 两台主机运行同一版本](#nodes) | 摘掉 A 后，B 可用原会话查看订单和附件 |
| 需要恢复到单进程 | [缩回单机](#single) | 只剩 1 个 API，独立 Worker 数量为 0 |

API 处理页面请求。Worker 消费后台任务，没有对外端口。订单微服务单独处理订单业务，增加 Worker 不会自动拆出订单模块。

独立 API 可选用[双上游示例](./proxy)。卷异常或复制进度不明时，按[共享卷与数据主备切换](./failover)先摘流和停写，切换前验证[恢复步骤](./rollback)。

默认用一个 `all` 进程。后台任务拖慢 HTTP 或需要逐个替换 API 时，再拆成 API 和 Worker。以下操作只适用于同机共享卷。

<span id="split"></span>

## 从单机切换

先按[单机部署](../deployment/docker)完成首次登录、密码退役和备份。在维护窗口停止流量，确认没有在途写入。在 `deploy/stack/.env` 设置 `JIM_ROLE=api`、`JIM_MODE=upgrade`。

在 `server` 目录用 Bash 执行。确保镜像已构建，沿用原来的项目名、版本、数据库和卷。配置检查报错时先修复，别继续启动。

```bash
stack() { docker compose --env-file deploy/stack/.env -f deploy/stack/docker-compose.yml "$@"; }
stack --profile split config --quiet
stack --profile split up --no-build -d --wait --wait-timeout 240 --scale api=2 --scale worker=2
stack --profile split ps
stack --profile split logs --tail=30 worker
```

两类进程使用同一镜像，只有 API 提供 HTTP。网关通过 Docker DNS 获取副本地址。实例变更后等待解析缓存刷新，再测重连。Worker 不开放探测端口，检查任务最终状态、重复记录和积压。

### 怎么知道已经生效

```bash
stack --profile split ps --status running -q api | wc -l
stack --profile split ps --status running -q worker | wc -l
stack --profile split ps -a migrate
```

前两行应分别输出 **2、2**。迁移容器应正常退出，退出码为 0。登录原后台，在两个页面分别读取同一笔测试订单，再提交一次测试任务，确认只产生一条业务结果。若任务一直等待，先看 Worker 日志和 Redis 连接。若 502，检查 API 健康和网关解析。

## 故障接管验收

在隔离副本停止消费者，重复提交同一幂等键，确认只有一条待办记录。恢复一个 Worker 核对完成状态。在测试容器内暂停已认领的健康检查并终止该容器，等租约过期后核对重试次数与最终结果。BullMQ 每 10 秒检查停滞任务，实际恢复还受执行租约和调度周期影响。分别中断 API 和 Worker，复测会话、附件和实时连接。脚本见 `server/test/compose-stack.sh`，只在一次性检出执行。

<span id="nodes"></span>

## 跨主机演练

下面是独立部署变体。上面的 `--scale` 只在当前 Docker 主机增加容器。演练用了三台 Linux 虚拟机，一台承载入口与依赖，另两台各运行一个 API 和一个 Worker。虚拟机共用物理机，NFS 仍是单点。

1. 在两台应用机挂载同一个受限 NFSv4 目录，映射到容器内的 `SHARED_FILE_ROOT`。提前创建普通文件 `.jim-volume`，写入同一个非敏感标识，例如 `private-01`。在两个角色的环境中设置 `SHARED_VOLUME_ID=private-01`。标识只用于检查挂载，另用两端读写和摘要证明共享。
2. 仅在私网开放依赖。两节点共用数据库、受保护的 Redis、认证密钥及来源设置。每次升级只运行一个迁移任务。先验 A 上传 B 下载，再测两个节点竞争同一配额、跨节点签票与注销。实时设置通过定时核对传播，首次启用后等各节点就绪再发票。
3. 拔掉一个应用节点的网络后，对仍可用的节点复测会话和附件。只在隔离环境关闭已领取合成任务的主机，核对业务记录数、尝试次数及幂等重放。关闭节点前后记录时间，避免把探测间隔当成恢复时间。
4. 替换卷标识时，读写与健康检查应返回 503。切断 NFS 后客户端可能命中缓存，健康检查也可能延迟发现中断。监控挂载状态并主动摘除故障实例，恢复后核对附件再接流。

### 两台主机分别怎么启动

已有构建产物时，可以在两台 Linux 应用机直接运行 Node。下例使用相同路径的私有配置文件，进程管理器分别维护 API 和 Worker。先完成一次迁移，避免每台机器都初始化数据库。

| 配置 | 两台主机的要求 |
| --- | --- |
| `NODE_ENV`、`PORT` | `production`，示例 API 端口为 3000 |
| `DB_HOST`、`REDIS_HOST` | 指向同一组内网依赖，使用运行账号，统一 Redis 前缀 |
| `AUTH_ADMIN_ORIGINS`、`TRUST_PROXY` | 同一 HTTPS 入口，按真实代理层数配置 |
| `SHARED_FILE_ROOT`、`SHARED_VOLUME_ID` | 已挂载的共享目录绝对路径、与卷标文件一致的标识 |

在每台机器的 `server` 目录分别运行以下两个进程。Compose 使用 `JIM_ROLE`，直接运行 Node 使用 `APP_ROLE`。

```bash
APP_ROLE=api node --env-file=/etc/jim/runtime.env dist/main.js
```

```bash
APP_ROLE=worker node --env-file=/etc/jim/runtime.env dist/main.js
```

从可信网关检查两台机器，替换示例内网域名。两次都成功再按[双上游配置](./proxy)接入。只把 API 加到网关。

```bash
curl -fsS http://api-a.internal:3000/health
curl -fsS http://api-b.internal:3000/health
```

**如果还独立部署订单**，所有 API 都要配置 `JIM_MODULES_CONFIG` 并能访问目标版本。A 的 `127.0.0.1` 只连接 A 自己。共用一组远程订单进程时，用[受保护的内网 HTTPS 入口](../modules/order-service#release)。每个 API 单独发一次测试请求并核对实际版本，修改配置后逐台重启主站。

### 代理与失败重试

对启用连接复用的命名上游，普通 HTTP 请求清空 Connection，WebSocket 请求才发送 upgrade。以下 map 放在 http 块，转发头用于代理位置。实测 Nginx 1.30.9 命名上游强制 close 会让连续 MCP 调用间歇返回 400。默认单机网关使用变量转发，未复现这个问题。

```nginx
map $http_upgrade $upstream_connection {
    default upgrade;
    ''      '';
}
```

```nginx
proxy_http_version 1.1;
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection $upstream_connection;
proxy_buffering off;
```

按接口分别设超时。短查询在隔离网段使用 1 秒连接和 2 秒读取超时完成了断网复测。不要套用到上传、流式 MCP 或 WebSocket。不要开启非幂等写请求的自动重试。

### 切换有状态依赖

停写并等待在途任务完成，隔离旧主写入。MySQL 核对复制线程和已执行 GTID 集合，Redis 核对链路、复制偏移和已确认标记。旧主停止且确认不会自行恢复写入后，再提升副本并更新 API 和 Worker 的连接。检查旧会话、旧附件、新写入、任务重放及注销。出现复制缺口或疑似双主时保持停写，先对账。此处验证了人工切换，自动选主、独立机房和共享存储本身的容灾需另验。

<span id="single"></span>

## 回到单机

以下适用于同机 Compose，沿用上文定义的 `stack` 命令。暂停入站流量，等待任务落账。把 `JIM_ROLE` 改回 `all`，显式将 worker 数量设为零，防止后台进程残留。

```bash
stack --profile split up --no-build -d --wait --scale api=1 --scale worker=0
stack --profile split ps
```

跨机需要另外验证共享卷或对象存储的字节一致性、租户隔离、网络分区与依赖切换。相同卷名不能证明两个主机共享数据。见[运行诊断](../deployment/runtime)。

## 什么时候需要拆服务 {#choose-mode}

先保持默认 `all`。用同一份合成数据记录请求延迟、队列等待时间和机器内存，再根据实际瓶颈选择。每次只改一个变量，复测同一批请求。

| 你遇到的问题 | 首次练习 | 成功标准 |
| --- | --- | --- |
| 长任务拖慢页面 | 按本页拆 API 和 Worker | 任务执行时页面可用，重复提交只生效一次 |
| 需要轮换 API 版本 | 按[代理教程](./proxy)先加第二个上游，再摘掉一个 | 原会话、附件可用，实时连接能重连 |
| 整台机器不可用 | 先读[故障切换](./failover)，在独立主机验证 | 记录实际恢复时间、丢失的已确认写入和需要人工处理的步骤 |
| 订单需要独立升级 | [独立部署业务模块](../modules/order-service) | 共享 MySQL 与 Redis，写请求结果不明时用原键核实 |
| 编码预览需要独立部署 | [部署计算服务](../modules/service#custom) | 重启主站后验证预览结果和调用数 |

同机增加进程不会抵御宿主机故障。已有虚拟机演练覆盖共享 NFS 和停写后的手工主备切换。要承诺物理容灾，还需验证存储、入口、数据主节点突然失效及恢复后旧主隔离。拆微服务前先明确数据所有者、服务鉴权、超时、重试幂等和补偿边界。
