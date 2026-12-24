<script setup>
import DeviceExample from '../.vitepress/components/DeviceExample.vue'
</script>

# 界面预览与源码下载 {#在线演示与源码下载}

## 先看页面

[浏览真实截图](./features)或[试用设备筛选](../components/library)。筛选示例只读取页面中的两条记录。本站暂未开放共享后台，想登录并保存修改，请按[快速启动](./start)运行本机副本，使用合成数据。

## 找到停用的投影仪

1. 在下方输入 `投影仪`，选择 **停用**。应只剩下展厅投影仪。
2. 点击 **DEV-003**。查看当前选择，以及分页请求中 `eq.enabled` 的值 `false`。
3. 选择 **重置**，应恢复两条记录。请求内容仅用于展示，练习不会连接数据库。

<DeviceExample />

还可以[试着修改字典选项](../system/settings#dictionary)，或[自己实现这个设备页面](../quick/prepare)。

## 获取源码

在空目录克隆两个同级仓库。

```bash
git clone https://github.com/Jim-NestJS-Admin/server.git
git clone https://github.com/Jim-NestJS-Admin/admin.git
```

开发工具和文档分别在 [Skills](https://github.com/Jim-NestJS-Admin/skills) 和 [doc](https://github.com/Jim-NestJS-Admin/doc)。下载压缩包时把目录名改回 `server`、`admin`。开发与生成操作建议保留 Git 历史。

## 十分钟体验路线

完成[本地启动](./start)后，登录默认租户，打开订单测试，核对搜索和分页。再按[首次修改](./first-change)为该页面添加提示。若需把系统交给同事试用，先读[单机部署](../deployment/docker)，不要把开发端口暴露到公网。

## 给团队搭建演示环境 {#hosting}

只展示页面时，优先使用静态站。需要多人登录、提交表单或验证权限时，另备隔离的 Linux 主机，运行 Jim、MySQL、Redis 和私有附件卷。先在已有测试机验收，评估免费主机时再核对架构、可用区和额度。

| 方案 | 免费范围及限制 | 适用场景 |
|---|---|---|
| [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | 发布站点最大 1 GB，每月流量软限制 100 GB，可用 [HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) | 文档、截图、本站这样的交互练习。后端单独托管 |
| [Oracle Cloud A1](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) | 每月 1,500 OCPU 小时、9,000 GB 小时，约合 2 OCPU、12 GB 内存。主区域共 200 GB 启动卷和块存储。[注册需银行卡验证](https://www.oracle.com/cloud/free/faq/)，连续 7 天符合闲置判定的实例可能被回收 | ARM 候选主机。先验证应用和数据库镜像、迁移和恢复。单机指南验证的是 amd64 |
| [Render Free](https://render.com/docs/free) | 每工作区每月 750 实例小时，[每个 Web 实例 0.1 CPU、512 MB](https://render.com/docs/compute-plans)。15 分钟无流量会休眠，无持久磁盘。未绑支付方式时超额可暂停服务 | 轻量预览，可用 [onrender.com 与 TLS](https://render.com/docs/tls)。免费 PostgreSQL 30 天到期，免费 Key Value 重启丢数据，无法直接替代 Jim 的 MySQL 和持久队列 |

优先用自己的测试子域名和自动续期的 HTTPS 证书。临时演示可用 [No-IP 免费主机名](https://www.noip.com/free)，无需绑卡，每 30 天要确认续用，逾期可能被删除。域名仅负责解析，仍需单独配置 HTTPS。创建资源前核对官方页面，确认费用和过期策略。

### 开放访问前的检查

- 单独的数据库、Redis、附件卷及密钥，只放合成数据。只公开 HTTPS 入口，不暴露数据库和开发端口。
- 访客用普通租户只读角色。需要写入时为每场体验分配独立租户，限制上传、导出、请求频率和并发。关闭开发工具、真实外发和第三方回调。
- 到期先撤销会话、停止新写入并清空在途任务，再从同一份基准快照恢复隔离演示环境。复查权限、附件、队列和旧会话失效。恢复失败时保留本页交互预览。
