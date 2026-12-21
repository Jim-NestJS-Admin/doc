# 内置功能与界面预览

## 从一个页面认识系统

[![设备编号、启用状态和行操作](/images/guides/ledger-zh.png)](/images/guides/ledger-zh.png)

图中是[快速开发](../quick/prepare)创建的设备台账。框架提供查询、表格、表单、回收站和权限控制。设备字段由业务模块提供。按下面的条件搜索一台设备，然后切到英文，核对编号和总数保持不变。

```json
{"page":1,"size":20,"keyword":"DEV-003"}
```

## 按任务选入口

- 让两家企业使用不同菜单，先配置[套餐](../permission/tenant)和[组织范围](../permission/access)。
- 采购申请要经过财务和仓库，先做[节点表单](../examples/node-forms)。
- 面向客户开放文章和会员资料，分别看[网站](../cms/sites)和[会员端](../member/clients)。
- 查一次失败的后台任务，对照[任务记录](../system/tasks)和[日志](../system/audit)。
