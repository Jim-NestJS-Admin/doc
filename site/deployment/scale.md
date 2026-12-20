# 多实例部署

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

## 回到单机

暂停入站流量，等待任务落账。把 `JIM_ROLE` 改回 `all`，显式将 worker 数量设为零，防止后台进程残留。

```bash
stack --profile split up --no-build -d --wait --scale api=1 --scale worker=0
```

跨机需要另外验证共享卷或对象存储的字节一致性、租户隔离、网络分区与依赖切换。相同卷名不能证明两个主机共享数据。见[运行诊断](../deployment/runtime)。
