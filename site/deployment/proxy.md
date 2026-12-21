# 双上游、长连接与摘流

## 最小配置

单机继续使用[默认网关](./docker)。两台 API 时，将 `server/deploy/ha/upstream.conf` 和 `routes.conf` 复制到受控配置目录。替换两个内网地址、证书路径和前端静态目录。把下例相应部分合入已有配置，保留站点原有的安全策略。

```nginx
http {
    include /etc/nginx/jim/upstream.conf;
    server {
        listen 443 ssl;
        server_name admin.example.org;
        ssl_certificate /etc/nginx/tls/fullchain.pem;
        ssl_certificate_key /etc/nginx/tls/privkey.pem;
        include /etc/nginx/jim/routes.conf;
        root /srv/jim/web;
        location / { try_files $uri $uri/ /index.html; }
    }
}
```

先执行 `nginx -t`。只允许可信入口连接 API，按实际代理层数配置 `TRUST_PROXY`，保留带端口的 Host。核对代理上传限制与应用限制。

## 哪些请求允许重试

- `/health` 等待 3 秒，覆盖共享卷探测的 2 秒超时。上游明确返回 503 时直接透传，避免共享存储故障把两个节点都标记为断线。
- `/admin/session/profile` 的短查询读超时为 2 秒，允许在指定故障下最多尝试两台。定时逐台探测，入口健康不代表每个节点可写。
- 上传、业务写入、OAuth、MCP 和 WSS 关闭自动转发重试，读超时 300 秒。普通请求清空 Connection，只有升级连接发送 upgrade。超时后先用业务键查询结果。

## 滚动维护

先从上游移走 A，校验并重载配置，等待已有请求完成，再终止 A。用 B 验证旧会话、附件和连续 MCP 查询，重新取票连接 WSS，撤权后再查。A 健康且附件一致才接回。入口本身仍须独立容灾。
