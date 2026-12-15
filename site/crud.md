# 开发 CRUD 模块

先沿着已有的站点管理模块走一遍。在 `server/src/modules/cms` 中，站点字段、可查询列、业务校验和接口分别有明确的入口。

## 定义资源

1. 参照 `entity/cms.entity.ts` 的 `CmsSite`。实体继承 `BaseEntity`，用 `@CrudField` 标明可写场景和表单规则，用校验器限定长度和格式。涉及唯一值时设计租户范围的唯一索引。
2. 在模块中注册实体和服务，参照 `service/cms.service.ts` 处理跨字段校验。例如默认语言必须在支持语言集合中。
3. 在 `controller/admin/cms.controller.ts` 声明允许的动作和关键词。下面是站点资源的写法。

```ts
@CrudController({
  prefix: 'cms/site',
  label: '站点管理',
  entity: CmsSite,
  service: CmsSiteService,
  api: ['page', 'info', 'add', 'update', 'delete'],
  pageQuery: { keyWords: ['code', 'name', 'timezone', 'defaultLocale'] },
})
```

## 连接页面

[同步接口](./contracts) 后，参考 `admin/src/views/cms/site.vue`。简单资源沿用通用 CRUD。需要左树、语言切换或组合多个查询时，参考 `cms/content.vue` 的 `CrudPort`，将查询适配成 `rows` 和 `totalRows`。详情可用 `CrudRecordDetails`，只传当前用户有权查看的字段。

## 验收

用两个租户分别创建同编码资源，验证各自只能看到自己的数据。再用只读账号检查新增按钮、详情字段和直接调用写接口的结果。
