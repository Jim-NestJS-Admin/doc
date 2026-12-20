# 站内信与审批待办

**跟着做** · [实战：采购多表单审批](../examples/node-forms) 用一张采购申请，演示财务和仓库怎样各填一份表，复核人怎样核对两份记录。

## 从通知进入审批

打开「消息与接入 → 我的消息」。左侧选择未读消息或待办提醒，中间按标题搜索，右侧打开消息。遇到审批通知，点「查看审批单」核对原单和流转记录。

**读过通知后，待办仍可能存在。** 消息的已读状态和任务办理状态分别记录。办理请进入「我的待办」，历史结果在「我已处理」，自己提交的申请看「我发起的」。抄送和草稿也可从左侧进入。

从左侧点「我的待办」，选中间的「仓库登记」，右侧核对申请和填写区。只查看时关掉详情，不点同意或驳回。

[![仓库登记待办的申请明细与填写区](/images/guides/inbox-zh.png)](/images/guides/inbox-zh.png)

## 从待办列表打开可填的审批单

窄屏下，左侧文件夹会移到上方的 **消息分类**。选「我的待办」后点一条任务，先看「本次需要填写」，再对照下方的申请内容。

![仓库待办中的收货库位和采购事由](/images/workflow/fill-zh.png)

自定义收件箱可以向 `POST /admin/workflow/task/page` 发送以下筛选条件。拿到一行后，把它的 `instanceId` 和 `id` 分别作为 `id` 和 `taskId` 传给 `POST /admin/workflow/instance/document`。用通知编号代替任务编号会找不到待办。

```json
{ "page": 1, "size": 20, "eq": { "kind": "approve", "status": "pending" } }
```

## 排查角标

先比对 `GET /admin/notify/message/unread` 和未读列表。单条已读使用 `read`，全部已读使用 `read-all`。如果未读数已归零但审批仍有标记，再看[审批工作台](../workflow/workflow)。需要验证即时刷新时检查[实时通信](../integration/realtime)。

## 开发示例

下面只统计未读消息。即使为零，审批工作台也可能还有待办。

在已登录的管理端项目里使用。导入放在文件顶部，调用放在异步函数或 Vue 的 `<script setup>` 中。

```ts
import { api } from '@/api/client'

const { data } = await api.notifyMessageUnread({})
console.log(data.count)
```

[查看接口与权限码](../reference/api#inbox)
