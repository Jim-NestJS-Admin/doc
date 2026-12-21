# 部署架构与打包

## 根据运维条件选入口

|场景|建议|准备|
|---|---|---|
|已有 Node、MySQL、Redis|[单进程](./runtime)|进程管理、TLS、私有文件目录和备份|
|独立主机|[单机 Compose](./docker)|固定版本镜像、证书、三个持久卷|
|已有面板|[1Panel 路径编排](./panel)|独立项目名、目录、卷和 OpenResty|
|需要单独扩容|[分离 API 与 Worker](./scale)|共享存储、队列、双上游和故障处理人|

## 在构建机验证

分别锁定两个仓库的提交并安装锁文件依赖。以下命令从源码父目录开始。

```bash
cd server
pnpm build
pnpm jim deployment
cd ../admin
pnpm build
pnpm verify:production
pnpm smoke:production
```

`deployment` 检查静态配置，缺失部署材料时会列出问题。真正启动前另查目标主机的挂载、证书、监听端口和数据库用户。前端构建产物不放私钥与环境文件。单机无需 NFS 或双入口。

## 准备还原点

登记两个提交和镜像摘要、迁移历史、队列状态与私有文件摘要。先在独立目录验证[数据恢复](./rollback)。不兼容的变更需要停写窗口。
