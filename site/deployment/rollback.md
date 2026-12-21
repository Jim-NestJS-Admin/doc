# 升级、备份与回退

升级前先确认可恢复。记录前后端提交、不可复用的镜像标签与摘要、Compose 项目名、部署配置和当前迁移历史。密钥单独加密保管。

## 留下可恢复的副本

使用[单机部署](../deployment/docker)的 `stack` 函数。阻止新写入，等待任务完成并停止应用。分离部署同时停 Worker。以下命令在受控备份目录执行前先确认可用空间。

```bash
umask 077
stack --profile split stop web api worker
mkdir -p deploy/stack/backups
stack exec -T mysql sh -ec 'MYSQL_PWD="$MYSQL_PASSWORD" mysqldump --single-transaction --no-tablespaces --set-gtid-purged=OFF -ujim_app jim_admin' > deploy/stack/backups/database.sql
stack stop redis mysql
```

另做数据库、队列和私有文件三个卷的一致冷备。用 `stack config --volumes` 和容器实际挂载信息确认对象。生成校验和，复制到另一台受控主机，记录数据库和 Redis 版本。保留旧镜像和密钥，禁止删除原卷。

## 从共用数据库账号升级

仅适用于此前共用 `jim_app` 的内置 MySQL 卷。先用旧配置完成上述备份，再切换到新版编排。保留原有密码，在受限配置文件中加入独立随机的 `RUNTIME_DB_PASSWORD`，建议使用 32 字节随机数的十六进制表示。新卷跳过本节。

```bash
stack up --no-build -d --wait mysql
stack exec -T mysql bash /docker-entrypoint-initdb.d/20-jim-runtime.sh
stack exec -T mysql sh -ec 'MYSQL_PWD="$RUNTIME_DB_PASSWORD" mysql -ujim_runtime jim_admin -e "SHOW GRANTS"'
```

初始化脚本不会在已存在的数据目录上自动重跑。若账号已存在，先检查权限和凭据，不要重复创建、删卷或改用 root。外部数据库由管理员按同样的权限范围单独配置。

## 切换版本

在隔离副本检查新旧应用能否同时读取升级后的表。设 `JIM_MODE=upgrade`，更新 `JIM_VERSION` 到未使用的新标签。

```bash
stack config --quiet
stack build api web
stack up --no-build -d --wait --wait-timeout 240
stack ps -a
```

迁移失败时保持入口关闭，检查已执行历史和实际列。遇到部分 DDL、未知历史或不兼容修改时停止。不要让多个副本自行迁移。

## 决定回退方式

### 恢复前后怎么对账

在隔离副本完成以下练习。暂停真实外发和消费，给备份记录时间、版本及数据库、Redis 和私有文件三份摘要。只用合成记录验证。

|核对项|备份时|备份后新增一笔|独立恢复后|
|---|---|---|---|
|附件|1 个，共 67 字节|2 个，共 134 字节|1 个，摘要与备份一致|
|健康任务|1 条成功|2 条成功|1 条成功，执行次数为 1|
|Redis 测试标记|`before`|`after`|`before`|

这是一次演练的实际结果。恢复出的数据符合备份时间点，仍缺之后的第二笔。用租户、记录主键、幂等键和附件摘要逐项比对源端已确认清单。把缺失、孤立、重复和结果未知的操作分列。保留原卷，无法解释的差异由业务负责人核实，核实前不切流、不重放。

- **表结构兼容**。恢复原前后端镜像、配置和标签，保持数据不变。仅在确认兼容时用 `stack up --no-build --no-deps -d api web`，避免旧版重复迁移。分离部署还需同步回退 Worker 并恢复副本数。
- **表结构不兼容**。在另一个项目名、端口和新卷上恢复一致的冷备，匹配旧版依赖和密钥。先断开外发渠道，核对备份之后的新增写入与回执，明确损失窗口再决定切流。

核对登录、旧会话策略、附件摘要、租户权限、任务唯一性、实时重连及退出。记录恢复时间和无法恢复的数据范围。隔离 Linux 演练脚本见 `server/test/compose-stack.sh`，仅限专用临时检出。
