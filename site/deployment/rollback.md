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

## 从 v1.0.0 升级到 v1.1.0 {#v110}

升级前先完成或取消在途分片上传。下表是上面升级流程中应出现的新增迁移。每个数据库只由一个迁移进程执行一次，完成后核对迁移历史与实际结构。

| 迁移 | 升级结果 | 回退限制 |
| --- | --- | --- |
| `FileOfficeMime1814906215554` | `file_asset.mime` 扩为 `varchar(128)` | 有值超过 64 个字符时拒绝缩列，保留扩展列并验证旧程序能读取 |
| `FileUploadPolicy1814906215555` | 创建 `file_upload_policy` | 表内有任何记录时拒绝删表，先备份并迁移策略，禁止清空记录强行回退 |

切流前用隔离副本逐项确认。

1. 用密码登录并检查菜单和角色。仅本机专用开发库可用 [`pnpm menus:local`](./runtime) 补齐菜单。确认旧的内置 AI 入口已消失，已有数据仍保留。
2. 核对[第三方登录](../integration/integrations#social-login)的启用状态与账号绑定。保留原加密配置，不要为迁移重新生成密钥。
3. 下载一个旧附件核对摘要，再上传合成文件验证暂停、续传和授权下载。多副本共享私有分片目录，详见[分片上传](../system/files#resume)。
4. 启用插件前核对[主站信任文件](../modules/plugins#trust)、平台权限和备份范围。插件在线回滚仅切换插件定义，不能撤销数据写入或代替主站恢复。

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

### 用脱敏清单定位差异

停写后，在隔离环境按同一租户和存储范围准备两份清单。分别从数据库和存储目录取数，使用相同的匿名对象编号。以下是能直接运行的最小空附件示例。保存为 `manifest.json`，在开发副本的 `server` 执行 `pnpm jim reconcile manifest.json`。

```json
{"expected":{"complete":true,"scope":"tenantA","migrations":["m1"],"files":[],"objects":[],"usedBytes":0,"tasks":[],"markers":["b1"]},
 "actual":{"complete":true,"scope":"tenantA","migrations":["m1"],"files":[],"objects":[],"usedBytes":0,"tasks":[],"markers":["b1"]}}
```

- `expected` 是核准基线，`actual` 来自恢复副本。只有清点完整才设 `complete`。两侧 `scope` 必须相同。按执行顺序列出迁移，业务标记应能区分不同写入内容。
- `files` 是数据库条目，`objects` 是实际对象。每项含 `id`、整数 `bytes` 和 64 位小写十六进制 `sha256`。把实际计费字节数填入 `usedBytes`。任务含 `id`、`status`、整数 `attempts`。编号与状态只用 1–64 位英文字母、数字、下划线或短横线。
- 迁移、业务标记至少各一项。迁移最多 2,000 项，其他数组各最多 5,000 项。超限时先规划可独立核算的范围，不能直接截断。
- 将示例的 `actual.markers` 改为 `["b2"]` 再执行。应报告旧标记缺失和新标记多出。结果最多展示 50 处差异，`total` 给出总数。行号从 1 开始，缺失项查基线或文件清单，0 表示整体检查。

`match` 只说明两份输入一致。出现 `different` 或 `insufficient` 时停止放行。工具不会读数据库、删除孤立文件或补发任务。保留原卷，先查在途写入与实际业务凭据。
