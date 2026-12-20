# 多实例部署

独立 API 可选用[双上游示例](./proxy)。卷异常或复制进度不明时，按[共享卷与数据主备切换](./failover)先摘流和停写，切换前验证[恢复步骤](./rollback)。

默认用一个 `all` 进程。后台任务拖慢 HTTP 或需要逐个替换 API 时，再拆成 API 和 Worker。以下操作只适用于同机共享卷。

## 从单机切换

先按[单机部署](../deployment/docker)完成首次登录、密码退役和备份。在维护窗口停止流量，确认没有在途写入。在 `deploy/stack/.env` 设置 `JIM_ROLE=api`、`JIM_MODE=upgrade`。

```bash
stack --profile split up --no-build -d --wait --wait-timeout 240 --scale api=2 --scale worker=2
stack --profile split ps
stack --profile split logs --tail=30 worker
```

两类进程使用同一镜像，只有 API 提供 HTTP。网关通过 Docker DNS 获取副本地址。实例变更后等待解析缓存刷新，再测重连。Worker 不开放探测端口，检查任务最终状态、重复记录和积压。

## 故障接管验收

在隔离副本停止消费者，重复提交同一幂等键，确认只有一条待办记录。恢复一个 Worker 核对完成状态。在测试容器内暂停已认领的健康检查并终止该容器，等租约过期后核对重试次数与最终结果。BullMQ 每 10 秒检查停滞任务，实际恢复还受执行租约和调度周期影响。分别中断 API 和 Worker，复测会话、附件和实时连接。脚本见 `server/test/compose-stack.sh`，只在一次性检出执行。

## 跨主机演练

下面是独立部署变体。上面的 `--scale` 只在当前 Docker 主机增加容器。演练用了三台 Linux 虚拟机，一台承载入口与依赖，另两台各运行一个 API 和一个 Worker。虚拟机共用物理机，NFS 仍是单点。

1. 在两台应用机挂载同一个受限 NFSv4 目录，映射到容器内的 `SHARED_FILE_ROOT`。提前创建普通文件 `.jim-volume`，写入同一个非敏感标识，例如 `private-01`。在两个角色的环境中设置 `SHARED_VOLUME_ID=private-01`。标识只用于检查挂载，另用两端读写和摘要证明共享。
2. 仅在私网开放依赖。两节点共用数据库、受保护的 Redis、认证密钥及来源设置。每次升级只运行一个迁移任务。先验 A 上传 B 下载，再测两个节点竞争同一配额、跨节点签票与注销。实时设置通过定时核对传播，首次启用后等各节点就绪再发票。
3. 拔掉一个应用节点的网络后，对仍可用的节点复测会话和附件。只在隔离环境关闭已领取合成任务的主机，核对业务记录数、尝试次数及幂等重放。关闭节点前后记录时间，避免把探测间隔当成恢复时间。
4. 替换卷标识时，读写与健康检查应返回 503。切断 NFS 后客户端可能命中缓存，健康检查也可能延迟发现中断。监控挂载状态并主动摘除故障实例，恢复后核对附件再接流。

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

## 回到单机

暂停入站流量，等待任务落账。把 `JIM_ROLE` 改回 `all`，显式将 worker 数量设为零，防止后台进程残留。

```bash
stack --profile split up --no-build -d --wait --scale api=1 --scale worker=0
```

跨机需要另外验证共享卷或对象存储的字节一致性、租户隔离、网络分区与依赖切换。相同卷名不能证明两个主机共享数据。见[运行诊断](../deployment/runtime)。
