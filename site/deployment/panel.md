# 1Panel 快速部署

**推荐在目标机预构建镜像，再按路径导入。** 在隔离 Linux 主机启动了 1Panel 2.6.1，验证了登录页、独立 Compose 项目和两层 Nginx HTTPS 反代。面板内创建编排及 OpenResty 网站仍待验证。

## 路线 A · 新服务器

1. 在面板所在 Linux 主机准备 `/opt/jim/server` 和 `/opt/jim/admin`。按照[单机部署](../deployment/docker)生成配置，外部来源用最终地址，例如 `https://admin.example.org`。内层网关也需要有效的证书链和私钥。
2. 在 server 目录加载单机指南中的 `stack` 函数，执行下方命令。面板的容器编排选择路径 `/opt/jim/server/deploy/stack/docker-compose.panel.yml`。确认面板使用相邻的 `.env` 和正确的项目名。若不能读取变量，停止创建并从 CLI 管理，切勿粘贴已展开的配置。
3. 确认 `migrate` 成功退出。创建反向代理网站，绑定域名并配置外层 HTTPS。若 OpenResty 与主机共享网络，目标使用 `https://127.0.0.1:8443`。若网关位于独立网络，先验证可达性，再通过受限共享网络按服务名连接。容器中的回环地址指向自己。
4. 保留原始 Host，启用上游 TLS 校验并设置与内层证书匹配的 SNI。转发 Upgrade 和 Connection，关闭 API 缓存与流式缓冲。默认内层以直接代理地址限流，若需真实来源，先限定可信代理地址，再配置真实客户端 IP 解析。

### 生成路径编排文件

```bash
stack config --quiet
stack build api web
node deploy/stack/panel.mjs
docker compose --env-file deploy/stack/.env -f deploy/stack/docker-compose.panel.yml config --quiet
```

生成器只写新文件。前后端使用已构建的本地镜像，保留变量占位符、健康检查及迁移顺序，证书、网关配置和初始化脚本改用当前主机的绝对路径。更换目录或版本时先备份旧文件，再生成并比较差异。项目名决定数据卷，升级时保持不变，恢复演练必须改用独立项目名和端口。

## 路线 B · 复用已有数据库

这是单独审查的配置变体。准备专用空库 `jim_admin`、仅限该库的迁移用户 `jim_app` 和仅有查询、插入、更新、删除权限的 `jim_runtime`，分别设置 `DB_PASSWORD` 和 `RUNTIME_DB_PASSWORD`。使用独立受密码保护的 Redis，禁止把共享实例的管理员凭据交给应用。

- 在部署副本中去掉内置 mysql、redis 服务和对应卷。将 `x-service.environment` 中的 DB_HOST、REDIS_HOST、端口、密码指向可达的私网地址。删除 migrate 对内置服务的依赖前，改用外部就绪检查。
- 对已有数据先在副本检查迁移历史和账号，使用 upgrade。网站备份需另配数据库、队列、私有文件和密钥备份。每次演练选择一个管理入口，避免面板与 CLI 创建两个不同的编排项目。

## 放行检查

验证 `/health`、登录、上传、长连接、撤权、升级和[独立恢复](../deployment/rollback)。只有固定版本的镜像可供分发后，再将编排封装为本地应用商店模板。

[1Panel · Compose](https://docs.fit2cloud.com/1panel/user_manual/containers/compose/) · [反向代理](https://docs.fit2cloud.com/1panel/user_manual/websites/website-create/) · [网站配置](https://docs.fit2cloud.com/1panel/user_manual/websites/website-config-basic/)
