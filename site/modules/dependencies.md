# 采购与库存模块拆装

## 先区分内置示例和项目模块

`supplier` 提供供应商示例。采购单和库存台账需要按业务单独登记。内置清单没有 `inventory` 选项。下面用现成的 `member → cms` 依赖和已登记的设备模块练习。

```bash
pnpm jim modules member
pnpm jim profile "supplier,member"
pnpm jim discover
pnpm jim sync --module asset/device --state disabled
```

第一条的依赖顺序中 CMS 先于会员。最后一条仅适用于已经完成[设备案例](../quick/manual)的工作区，以 `discover` 返回的键为准。

## 采购项目如何拆装

1. 明确采购单是否必须入库。必须入库时，将库存登记为必选依赖，先装库存再装采购。
2. 预览停用库存，仍有依赖时保留原配置。若允许独立采购，先定义关闭入库按钮和拒绝接口的行为。
3. 先停写并处理未完成调拨，再停用调用方，最后停用库存。重建并检查旧单可读性，历史查询另留受控入口。
4. 恢复时按依赖正序启用，重验套餐、角色和[补偿流程](../composition/transfers)。
