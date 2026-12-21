# 1Panel 快速部署

**先构建镜像，在 1Panel 通过路径创建编排。** 已用社区版 2.6.1 的浏览器界面完成创建、OpenResty 反代、HTTPS 和版本更新。默认单机只需一台主机。

## 路线 A · 新服务器

1. 在面板所在 Linux 主机准备 `/opt/jim/server` 和 `/opt/jim/admin`。按照[单机部署](../deployment/docker)生成配置，外部来源用最终地址，例如 `https://admin.example.org`。内层网关也需要有效的证书链和私钥。
2. 在 server 目录加载单机指南中的 `stack` 函数，执行下方命令。面板的容器编排选择路径 `/opt/jim/server/deploy/stack/docker-compose.panel.yml`。确认面板使用相邻的 `.env` 和正确的项目名。若不能读取变量，停止创建并从 CLI 管理，切勿粘贴已展开的配置。
3. 确认 `migrate` 成功退出。创建反向代理网站，绑定域名并配置外层 HTTPS。若 OpenResty 与主机共享网络，目标使用 `https://127.0.0.1:8443`。若网关位于独立网络，先验证可达性，再通过受限共享网络按服务名连接。容器中的回环地址指向自己。
4. 保留原始 Host，启用上游 TLS 校验并设置与内层证书匹配的 SNI。转发 Upgrade 和 Connection，关闭 API 缓存与流式缓冲。默认内层以直接代理地址限流，若需真实来源，先限定可信代理地址，再配置真实客户端 IP 解析。

### 生成路径编排文件

只在面板路径下，需要在 `deploy/stack/.env` 指定唯一的 `JIM_PANEL_PROJECT`，例如 `jim_demo`。名称以小写字母或数字开头，后续可含小写字母、数字、下划线与连字符，总长不超过 63。若设置了 `COMPOSE_PROJECT_NAME` 必须一致。以下命令在目标 Linux 主机使用本地 Docker socket。第二套项目另用目录、名字和端口。

```bash
chmod 0644 deploy/stack/runtime-user.sh
stack config --quiet
stack build api web
node deploy/stack/panel.mjs
node deploy/stack/panel.mjs --check
docker compose --env-file deploy/stack/.env -f deploy/stack/docker-compose.panel.yml config --quiet
```

生成器只写新文件。前后端使用已构建的本地镜像，保留变量占位符、健康检查及迁移顺序，证书、网关配置和初始化脚本改用当前主机的绝对路径。更换目录或版本时先备份旧文件，再生成并比较差异。项目名决定数据卷，升级时保持不变，恢复演练必须改用独立项目名和端口。

### 在面板创建并判断是否成功

打开 **容器 → 编排 → 创建 → 路径选择**，确认面板自动读取相邻环境文件，关闭强制拉取。不要复制含凭据的界面或日志。旧版编排未指定顶层项目名时，面板采用父目录名 `stack`，优先级高于输入框。原 CLI 项目可能叫 `jim-stack`。保存前先核对容器标签和实际卷名。多套安装各用独立目录。管理入口切换前必须确认项目和挂载相同。

查看任务日志。实测面板显示 **4/5 部分启动**，原因是一次性迁移容器已退出。只有迁移退出码为 0 且另外四个服务健康时才能放行。MySQL 读不到初始化脚本时检查其属主和权限。脚本不含密码，只有该脚本设为 0644，环境文件和私钥继续限制访问。已有数据目录按[账号升级说明](../deployment/rollback)处理。

创建或升级后运行 `node deploy/stack/panel.mjs --status`，核对迁移退出码、四个服务健康、挂载和镜像标签。初始化模式下，`--check` 会拒绝已创建的项目，创建后改用 `--status`。静态 `pnpm jim deployment` 和 `inspect_deployment` 不验证实际卷归属。

生成文件固定项目名和数据库、队列、私有文件的卷名，用 `org.jim.stack-dir` 记录目录真实路径。遇到外部卷、缺少标签、升级缺卷或绑定目录不符时停止。旧版保留原编排，在独立环境做恢复验证后再迁移，不要清卷或补贴标签绕过检查。

### 配置 OpenResty

在应用商店安装 OpenResty。拉取超时可用获准的仓库或 [1Panel 官方镜像加速](https://1panel-dev.github.io/docs/v2/user_manual/containers/setting/)，核对准确标签和摘要后重建。在 **网站 → 创建 → 反向代理** 选择 HTTPS，主机网络下填 `127.0.0.1:8443`。到网站的 HTTPS 设置中配置外层证书。外部来源必须包含实际使用的非标准端口。

打开 **反向代理 → 源文**，保留 WebSocket 转发头，替换已有的 Host 和上游 TLS 设置。示例中的域名改为内层证书域名。信任链文件要在 OpenResty 容器内可读，放在网站公开目录之外。

```nginx
proxy_set_header Host $http_host;
proxy_ssl_server_name on;
proxy_ssl_name admin.example.org;
proxy_ssl_verify on;
proxy_ssl_trusted_certificate /www/sites/admin.example.org/upstream-ca.pem;
proxy_buffering off;
```

### 原地升级

保存重建前，把相同的升级配置同步到相邻的私有 `.env`，执行 `node deploy/stack/panel.mjs --check`。保留原项目名和路径。若面板另存环境变量，先核对两处设置相同。

先备份并暂停写入。用新标签预构建两端镜像，在原编排的「环境变量」更新 `JIM_VERSION`，改为 `JIM_MODE=upgrade`，完成改密后移除两份初始密码。保存并确认重建，等待任务日志完成。检查真实镜像标签、迁移结果和健康状态，再复核原会话、私有附件与 WSS，保留可回退的副本。

保存前比对面板显示的变量和编排目录中的 `.env`，确认选中的是原项目。挂载、目录或项目名冲突时停止，保留原卷。分别用两个管理员账号核对新密码可以登录、旧密码和旧会话已失效。仅删除环境变量不会更改已有账号的密码。

在隔离副本再次运行迁移，对比两次的迁移名称和顺序。若旧程序兼容当前表结构，可只回退镜像。否则按[回退与恢复](./rollback)在新项目中恢复同一备份点的数据库、队列和私有文件，核对附件内容和任务是否只执行一次。

## 路线 B · 复用已有数据库

这是单独审查的配置变体。准备专用空库 `jim_admin`、仅限该库的迁移用户 `jim_app` 和仅有查询、插入、更新、删除权限的 `jim_runtime`，分别设置 `DB_PASSWORD` 和 `RUNTIME_DB_PASSWORD`。使用独立受密码保护的 Redis，禁止把共享实例的管理员凭据交给应用。

- 在部署副本中去掉内置 mysql、redis 服务和对应卷。将 `x-service.environment` 中的 DB_HOST、REDIS_HOST、端口、密码指向可达的私网地址。删除 migrate 对内置服务的依赖前，改用外部就绪检查。
- 对已有数据先在副本检查迁移历史和账号，使用 upgrade。网站备份需另配数据库、队列、私有文件和密钥备份。每次演练选择一个管理入口，避免面板与 CLI 创建两个不同的编排项目。

## 放行检查

### 怎样确认容器真的换了版本

1. 在原项目工作目录记下 `node deploy/stack/panel.mjs --status` 输出的两组镜像 ID。升级前保存旧镜像、配置和三卷备份。标签要指向两个不同的实际构建。
2. 更新路径旁的私有环境配置并完成预检。在面板原项目的操作菜单选择「重建」。使用本机已构建的镜像时，保持「强制拉取镜像」关闭。不要把完整配置复制到工单。
3. 再次执行 `--status`。脚本将迁移、API 和前端容器的实际镜像 ID 与本机标签解析出的 ID 比较。遇到 `PANEL_IMAGE` 时先保持摘流，核对镜像是否缺失或标签是否被覆盖，再按发布记录重建。仅重启容器不会替换镜像。
4. 脚本只比较本机状态。另与可信发布记录核对，确认代码版本及来源。再用升级前的会话读取原附件，检查同键任务只执行一次。兼容版本回退后执行相同检查。

验证 `/health`、登录、上传、长连接、撤权、升级和[独立恢复](../deployment/rollback)。只有固定版本的镜像可供分发后，再将编排封装为本地应用商店模板。

[1Panel · Compose](https://docs.fit2cloud.com/1panel/user_manual/containers/compose/) · [反向代理](https://docs.fit2cloud.com/1panel/user_manual/websites/website-create/) · [网站配置](https://docs.fit2cloud.com/1panel/user_manual/websites/website-config-basic/)
