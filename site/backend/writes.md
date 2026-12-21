# 参数校验、事务与并发修改

## 在保存前规范编号

按[设备手册](../quick/manual)登记 `DeviceService`。沿用实体的长度和类型校验，在服务内加钩子。

```ts
protected override async beforeAdd(data: Partial<DeviceEntity>) {
  if (data.deviceNo) data.deviceNo = data.deviceNo.trim().toUpperCase();
}
```

同一规则也应覆盖允许改号的更新路径。保留数据库唯一索引，在权限和组织范围内处理冲突。关联记录要通过钩子参数中的同一事务管理器操作，通知等外部动作留到成功提交后。

## 复现并发修改

用两个标签页打开同一设备。先在 A 保存，再用 B 的旧版本提交，核对返回的冲突提示和数据库里的名称。B 应重新读取后让用户确认。传递行 ID 和原 `version`，勿通过自动取最新版本覆盖他人的修改。
