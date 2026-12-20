# 5.1 开发前准备

## 先拿到自己的工作区

这一章给每台设备登记一个编号、名称和启用开关。用同一租户的两名操作员检查可见范围。下文的 `server` 和 `admin` 都指你的副本。5.2、5.3、5.4 任选一种，重复练习请使用独立目录和空开发库。

按[本地启动](../guide/start)准备工具，两个源码目录并排放。在原始后端查看创建计划，确认目标路径为空、模块清单正确再运行最后一行。保留订单模块供第一次练习。

```bash
cd server
pnpm build
pnpm jim init ../lab --modules member,supplier,order --setup
pnpm jim init ../lab --modules member,supplier,order --setup --apply
```

## 建立基线

1. 阅读 `lab/START.md`。在新项目两端初始化 Git、安装依赖，按启动指南填本机配置。另用一组数据库、Redis 和端口，勿指回原项目。
2. 在新后端运行 `pnpm bootstrap:local`，确认迁移和初始化完成，再分别启动服务。用 `default` 登录，在订单测试中搜索 `DEMO`。在网络面板对照请求条件和返回的 `list`、`total`。
3. 做一次[小改动](../guide/first-change)，然后把两端的基线保存到各自的本地仓库。排除环境文件、运行日志和依赖目录。开始设备模块前停止开发服务，避免观察模式在写入一半时重启。

## 选择做法

想理解各文件的职责，读[手写版](./manual)。已有表结构设计，读[生成器版](./generate)。希望助手先列出差异，读[AI 版](./assistant)。三条路径最后都要核对菜单、角色和数据库。
