# 在线演示与源码下载

## 先看页面

[浏览界面](./features)可以直接查看实际界面。文档站没有共享管理员账号。完整体验请在本机运行，准备一套自己的测试数据，避免把真实资料放进演示。

## 获取源码

在空目录克隆两个同级仓库。

```bash
git clone https://github.com/Jim-NestJS-Admin/server.git
git clone https://github.com/Jim-NestJS-Admin/admin.git
```

开发工具和文档分别在 [Skills](https://github.com/Jim-NestJS-Admin/skills) 和 [doc](https://github.com/Jim-NestJS-Admin/doc)。下载压缩包时把目录名改回 `server`、`admin`。开发与生成操作建议保留 Git 历史。

## 十分钟体验路线

完成[本地启动](./start)后，登录默认租户，打开订单测试，核对搜索和分页。再按[首次修改](./first-change)为该页面添加提示。若需把系统交给同事试用，先读[单机部署](../deployment/docker)，不要把开发端口暴露到公网。
