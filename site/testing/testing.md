# 测试与排错

按任务选择测试。日常开发先跑提交前检查。调整权限或计费时，使用专用库做业务回归。变更部署方式时，按[升级与回退](../deployment/rollback)验证旧数据和恢复。下文命令中的测试名用于筛选用例。

先做一次不会提交审批的回归检查。用有待办的测试账号打开 **表单与流程 → 审批工作台 → 我的待办**。点「办理」，核对节点名称，关闭并刷新。同一条待办应该还在。空库请先按[采购示例](../examples/node-forms)准备申请。

[![审批工作台中三条待办理的任务](/images/guides/workbench-zh.png)](/images/guides/workbench-zh.png)

## 提交前检查

在两个仓库分别执行 `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm format:check` 和 `pnpm build`。先修复第一条失败，再重跑受影响的检查。

| 位置 | 额外检查 | 用途 |
| --- | --- | --- |
| admin | `pnpm gen:api:check` | API 快照与生成物一致 |
| admin | `pnpm gen:crud-schema:check` | 检查 CRUD 元数据 |
| admin | `pnpm smoke:production` | 在构建后验证生产预览 |
| server | `pnpm test:e2e` | 在隔离库验证接口、权限与事务 |

::: warning 隔离数据
后端端到端测试会写入并清理测试数据。先设置独立的 `DB_TEST_NAME`，检查 `vitest.config.e2e.ts` 中的环境保护规则。不要使用日常开发库或生产库。
:::

## 验证审批升级和运行监控

在 `server` 目录执行以下命令。先确认 MySQL 使用专用测试库、Redis 使用测试前缀。按顺序运行，两条命令会共用测试库。

```bash
pnpm test:e2e stage6-smoke -t "T89|T95"
pnpm test:e2e tenant-management -t "T98"
```

| 检查项 | 通过时能确认什么 |
| --- | --- |
| 旧审批升级 | 只有同一租户、未删除且仍待办的任务能从未删除的计时器获得截止时间。已有考勤、待登记事件或委托记录时，相应迁移会拒绝回退。 |
| 提醒与委托 | 任务办理后，迟到的计时回调不会重复提醒。受托人停用、失去原组织权限或委托还没开始时，新任务仍交给原办理人。 |
| 平台运行监控 | 平台账号能看到「平台管理 → 运行监控」。业务租户菜单和套餐中没有此入口，直接访问接口会返回 403。 |

第一条命令在测试库用独立表名演练迁移。它不会升级你的开发库。若测试通过但页面没有入口，检查环境是否已同步平台菜单，并重新登录平台账号。

## 复查手机和分栏表格

在 `admin` 目录执行。需要 Node 能加载 Playwright，且已安装其 Chromium。使用系统 Edge 时可设置环境变量 `JNA_BROWSER_CHANNEL=msedge`。测试脚本单独启动本机 18857 端口，用合成记录渲染真实 CRUD 组件，禁止访问后台接口。

```sh
node test/crud-layout.browser.mjs
```

检查控制台是否出现四条 `PASS`，分别对应普通和虚拟表格的中文、英文界面。脚本会检查 390 像素宽的手机布局，再将 1040 像素宽窗口的左栏拖宽，确认右侧变成紧凑布局。它还会滚动到末行、取消一次删除、模拟权限收回和列表刷新。权限与数据隔离仍需用服务端测试验证。

## 快速定位

- **接口 401**。核对登录状态。CMS 分发检查服务端密钥、站点编码和语言。
- **接口 403**。检查当前账号、租户套餐和动作权限。必要时重新登录刷新权限。
- **数据冲突**。重新读取详情，对比版本差异后再提交。审批按钮不要自动重试已过期的操作。
- **本地可用，构建失败**。确认 Node 和 pnpm 版本，使用锁文件安装，在相同分支重新生成契约。

## 终端练习

在 `admin` 目录执行。第一条检查类型，第二条运行前端测试。两者通过后再按下面的清单做完整检查。

```bash
pnpm typecheck
pnpm test
```

## 把本机性能对比放进发布检查

在 server 构建后执行。第一行采集稳定版，第二行在同机、同配置、同负载下采集候选版本。使用已获准的隔离端口，并为两轮请求留足限流额度。保存原始 JSON，避免把命令行横幅混进去。

```sh
node dist/scripts/jim.js benchmark 3000 > baseline.json
node dist/scripts/jim.js benchmark 3000 > current.json
pnpm jim release-check .env.production --compare baseline.json current.json
```

每轮预热一次，再以 8 并发请求 200 次 /health。任意请求失败、采样口径不符或文件无效都会阻断对比。候选 P95 超过 `max(基线 × 1.25, 基线 + 5 ms)` 时出现 `benchmark.regression`。例如基线 12 ms，17 ms 通过，18 ms 阻断。单独跑 `pnpm jim benchmark 3000 --baseline baseline.json` 可以直接采集并比较。发布检查还会核对生产配置、前后端产物及 API 契约，不会部署。业务接口需另外测。

## 检查业务性能与升级风险 {#business-probe}

健康检查快，审批也一定快吗？在后端目录单独采集登录、单条与整页 CRUD、审批和 MCP 指标。测试会写入数据，先确认连接指向全新的本机隔离测试库和缓存，关闭外部通知，按测试章节完成环境初始化。

```powershell
$env:JIM_BUSINESS_BENCH = '1'
try {
  corepack pnpm test:e2e test/stage6-smoke.e2e-spec.ts -t T198
} finally {
  Remove-Item Env:JIM_BUSINESS_BENCH
}
```

取输出中 `JIM_BUSINESS ` 后面的 JSON 对象。基线版本保存为 `baseline.json`，候选版本保存为 `current.json`。两次保持机器、测试数据与各组请求次数一致。执行 `pnpm jim compare-business current.json baseline.json`，只分享汇总对象。

- 各组 P95 同时超过基线的 125% 和基线加 5 ms 时失败。最大查询次数增加超过 2 次，或耗时至少 100 ms 的慢查询条数增加，也会失败。
- 如果整页比单条最多多查 3 次，即使耗时没变也会失败。先排查循环内的关联查询，再做并发压测。小样本只能用来发现回归。

### 升级前先看冲突

先在前后端各自获取目标分支。在后端执行 `pnpm jim upgrade-check origin/main origin/main`。第一个参数是后端目标引用，省略第二个参数只查后端。工具调用 Git 的 `merge-tree --write-tree`，可能生成 Git 对象，工作区和分支保持不变。

若 `valid` 为假，检查未提交改动、实际合并冲突、历史迁移修改或删除、时间戳重复。双方改过同一文件只提示重叠。通过后仍需备份、在隔离库演练迁移并验收页面，工具不会安装依赖或应用升级。

### 如何复测 MCP 记账开销

在同一机器用相同数据分别采集变更前后样本，覆盖当月首次计数和后续请求。用 `pnpm jim compare-business current.json baseline.json` 分开核对查询数、慢查询与 P95。首次调用直接写入一次用量，审计事件无需读回编号。另用完整端到端测试验证零额度、并发争抢最后一次、跨租户隔离、撤权和审计记录。少量请求仅供定位回归。

### 对比双并发请求 {#paired-business}

在上文隔离库 T198 命令中同时设置 `JIM_BUSINESS_BENCH=1` 和 `JIM_BUSINESS_PAIRS=1`，在同一个清理块里移除两个变量。使用专用测试库，固定机器和数据量。保留首次样本，再复测至少两轮。

保留原五组串行结果。可选的 `pairs` 分别对 CRUD 整页、审批和 MCP 发起 5 批请求，每批 2 个同时发出，两个都结束后才停止计时。P50、P95 和 `maxBatchQueries` 按整批计算，慢查询跨批累计。开发 MCP 的 `compare_business` 和 CLI 的 `jim compare-business` 拒绝混用模式或批次数。结果只代表该夹具下的回归表现。

### 浏览器验收范围

准备 Playwright 和 Chromium 后，在 admin 运行 `node test/page-matrix.browser.mjs`。使用已安装的 Chrome 时设置 `JNA_BROWSER_CHANNEL=chrome`。脚本在 390 和 1280 像素下以中英文、只读和操作角色打开内置导航页，检查页面宽度、面板内容及适用的表格模式。另跑 `node test/crud-layout.browser.mjs` 验证分栏、行复用和临时撤权。夹具使用合成数据，后端授权和自行安装的业务页仍须独立验收。

### 分级并发与撤权

在隔离测试库的 T198 命令中同时设置 `JIM_BUSINESS_BENCH=1`、`JIM_BUSINESS_LEVELS=1`，结束后清除两个变量。`levels` 按 1、2、5、10 并发各采集 5 批 MCP 查询。最后一档前等待 61 秒，让用户限流窗口自然到期，等待不计入延迟。分别查看 `p95Ms`、`maxQueries` 和整批 `batchP95Ms`、`maxBatchQueries`。两份报告须同档同批，`failures` 非零则对比失败。另验证跨租户撤权被拒和本人撤权后 10 个并发请求均返回 401。

### 巡检审批 {#inspection}

在一次性项目按内置 `inspection.json` 生成并登记巡检模块。确认使用空的专用 `_test` 库、独立 Redis，禁用外发通知。在 server 临时设置 `JIM_INSPECTION_E2E=1`，运行 `pnpm test:e2e test/stage6-smoke.e2e-spec.ts -t T218`，随后移除开关。测试会创建模拟租户与账号，登录后验证自审拦截、越权拒绝、驳回修改、重提通过、历史快照和会话撤销。

在有 Playwright 和 Chrome 的环境运行 `node test/panel-actions.browser.mjs`，配合 `node test/page-matrix.browser.mjs`。前者检查 15 个专用面板的刷新、切换、搜索、空状态和权限，后者检查全部内置页面的布局。使用模拟数据，登录后的真实接口另测。

## 独立巡检专项 {#inspection-live}

常规 CI 不生成业务模块。仅在 `jim init` 的一次性项目中先生成、登记第一版巡检，显式设置 `DB_HOST` 和 `REDIS_HOST` 为 `127.0.0.1`，提供独立端口、凭据及 `DB_TEST_NAME=inspection_demo_test`。禁止使用共享库，测试可清空数据。关闭外发和付费服务。

1. 在 server 运行 `pnpm test:inspection`。检查主子表并发写入仅一次成功、审批中禁止删除、重复删除、编号冲突回滚、按批次恢复和旧版本拒绝。用受限复核人检查列表、详情、历史、导入模板、MCP 和原授权。通过角色配置隐藏 `equipment:inspection.line` 的 `result` 后，旧快照应停止显示受限内容。
2. 浏览器验收先导出 OpenAPI 并重新生成 admin 客户端。在无 Git 副本使用 `node scripts/gen-api.mjs --source-revision REVISION`，记录实际来源版本和生成的契约摘要。为 admin 提供 Playwright 和本机 Chrome，在 server 进程设置 `JNA_BROWSER_CHANNEL=chrome`、`JIM_INSPECTION_BROWSER=1`，再执行上述专项。测试入口用真实网关、测试验证码和两个独立会话，覆盖中文桌面、英文窄屏、自审拦截、驳回、编辑重提、批准、旧快照、切组织与撤销会话。结束后移除开关。
3. 按升级步骤登记第二版并构建。保留第一版的测试库，**先不要运行自动建表测试**。仅在核准新增列迁移后，设置 `JIM_INSPECTION_UPGRADE=1`，运行 `node test/inspection-upgrade.mjs`。它在独立测试库直接验证单个迁移的 up，不登记迁移历史。检查旧值、新列为空、快照不变。开发库另按版本化迁移流程验证登记。重新生成客户端、复测并清理测试环境。

页面配置的历史列表和预览各自取消过期请求。角色配置里可按「主资源.明细名」选择子表，外键及系统字段不可配置。用 `node test/config-history.browser.mjs` 检查加载、取消离开、保存、乱序预览、还原和身份重置。巡检模块升级后检查 `documents.equipment.inspection.location` 的「巡检地点」和「Location」，保留自定义译文。

[巡检升级步骤](../reference/modules#inspection-upgrade)

## 业务 MCP 跨窗口验收

在独立库和 Redis 中临时设置 `JIM_BUSINESS_WINDOWS=1`，单独运行 `pnpm test:e2e test/stage6-smoke.e2e-spec.ts -t T229`。每个窗口连续 13 批，每批 5 次查询，窗口间等待 61 秒。核对每轮 60 次成功、5 次限流、无服务错误、撤权后 5 次拒绝和月度净增 180。分别报告成功请求 P95、单请求与整批 SQL 峰值、100 ms 以上慢查询和未释放的 QueryRunner。避免跨 UTC 月界运行。结果仅代表本机突发负载。

Skills 和文档仓库对任意目标分支的 PR 运行校验。文档只有在 main 上推送或手动触发时可上传 Pages 产物及部署。

### 完整后台与审批恢复

在已生成并登记巡检模块的一次性项目中，按后端 README 设置独立 MySQL 测试库、Redis、Playwright 和本机 Chrome。重新导出 OpenAPI 并生成客户端。在 server 同时设置 `JIM_INSPECTION_BROWSER=1`、`JIM_INSPECTION_UI=1`、`JNA_BROWSER_CHANNEL=chrome`，运行 `pnpm test:inspection`。仅开第一个开关时仍使用组件测试入口。完整模式从正式登录表单进入，验证码由专用 Redis 提供。核对双账号、中文桌面和英文窄屏、菜单、待办、驳回、重提、审批、历史深链接、切换组织和撤权后返回。结束后清除开关并关闭临时服务。

复验重启投递时，先执行 `pnpm build`，再跑完整浏览器专项。专项进程退出后保留原本机 MySQL、Redis 地址、独立端口、凭据和 `DB_TEST_NAME`，不要重新初始化数据。在 `server` 设置 `JIM_INSPECTION_RECOVERY=1`，依次执行 `node test/inspection-recovery.mjs resume` 和 `node test/inspection-recovery.mjs repeat`。两个进程都禁用自动同步表结构和外部投递。核对首次消费 4 条待发事件，再次启动不重复生成回执或站内信。结束后清除开关。

巡检专项同时检查人工审批与过期计时器认领竞争、重复办理、重新创建通知工作器后的发件箱消费及站内信去重。另在已用临时凭据初始化的本机导出项目中，保留 `BOOTSTRAP_PASSWORD`，显式设置独立端口和 `JIM_INSPECTION_SESSION=1`，按模块启停步骤执行 `node test/inspection-state.mjs STATE`。检查当前账号的菜单、九个权限及实际路由。跨重启对照改用 `node test/inspection-session.mjs`，保持该进程运行。另一终端逐轮构建和同步菜单，每轮完成后在首个终端依次输入 enabled、disabled、archived、archived、enabled。父进程只在内存保留首次登录会话。若出现 expired，只能说明会话过期，应重新登录复验。

独立库中临时设置 `JIM_BUSINESS_BOUNDARY=1` 后执行 `pnpm test:e2e test/stage6-smoke.e2e-spec.ts -t T236 --disableConsoleIntercept`。仅在已授权的计费回调内控制日期。核对跨 UTC 月界两个窗口各消费最后一个额度，重试不超额，其他租户计数不变。撤权竞争中区分在途请求和撤权完成后的新请求。报告仅代表两批计费操作的观测值。

### 并行通知与授权边界

在仅本机可访问的导出项目，先构建并跑完整双语巡检。保留同一专用测试库、Redis 和 `JIM_INSPECTION_RECOVERY=1`。要复验进程中断，直接执行 `node test/inspection-recovery.mjs race`，随后执行 `node test/inspection-recovery.mjs repeat`。race 替代首次 resume，已消费过的夹具需重新生成。子进程在站内信写入但未提交时退出，再模拟投递租约提交后退出。主进程验证回滚、跨租户不可见、过期接管、两次认领和一次本机接收。测试替身不会发出外部消息。结束后移除开关并关闭专用服务。

巡检专项输出 T243。切换组织后，已有 PKCE 授权仍按签发组织和当前字段权限读取。仅替换计费月份，令牌时钟保持真实。两个月分别并发争取最后一次额度，核对重试、资源权限收回和 MCP 资格撤销后的拒绝与用量。核对请求 SQL 计数和 QueryRunner 释放。独立界面回归可在配置好 Playwright 的 admin 中执行 `node test/upgrade.browser.mjs`。

### 本机专项回归

在 server 执行 `pnpm test:local` 仅列出计划。按需选择一组或多组，例如 `pnpm test:local regular business`。结果列出实际执行、失败和跳过原因。已选组缺前提或失败时返回非零，后续组停止。请只使用隔离测试数据，将 MySQL 和 Redis 主机显式设为 `127.0.0.1`，提供专用端口、进程级凭据、不同的 `DB_NAME` 和 `DB_TEST_NAME`，后者以 `_test` 结尾。测试会写入专库。

- `regular` 跑常规 E2E，默认跳过五个专项。`business` 逐项执行 T198、T229 和 T236，包括真实限流窗口等待。
- `inspection` 仅用于按上文生成、登记并构建巡检模块的一次性导出项目。先同步前端接口并配置 Playwright，使用 `inspection` 开头的专用测试库。运行 T218、T226、双语 UI 和进程中断检查。业务 MCP 用 PKCE 授权，依次预览、请求送审、本人在原组织确认、查询状态。重试使用同一 requestId。角色、版本和授权在确认前复核。确认与本人撤权以授权行锁排序，已提交的流程保留。
- `browser` 按顺序运行 admin 下的浏览器脚本。服务由各脚本关闭。调用方负责结束专用数据库与 Redis 并清除临时凭据。入口不保存原始日志。

通知已领取但尚未发送时可在租约到期后接管。只有明确支持幂等的接收端可按同一投递键自动补发。其他渠道（含当前企业微信适配器）发送结果未知时在投递记录显示 `review`，暂停重试。人工按收件人、渠道和时间核对回执，先确认未送达再决定是否补发。旧租约回执不得改写新结果。

送审确认在写入事务中复核客户端、授权、账号、组织成员和角色。验证撤权先提交时拒绝写入，送审先提交时重试仍只有一条流程。菜单同步后按需授予 `notify:message:review`，同时要求本人消息详情权限。核对投递时区分未发出 `unsent`、明确拒绝 `rejected` 和结果未知 `review`。仅在核实回执后选择已收到、未收到并重试或停止。操作按记录版本互斥，原因与操作人随事务审计。重试前复核任务和收件权限。渠道失去去重能力时暂停自动重试。

按 `results` 逐项核对 `unit`、`passed`、`skipped`、`errors`、`elapsedMs` 和 `reason`。顶层 passed 统计成功步骤。浏览器和恢复脚本按脚本计，Vitest 按选中用例计。`unmatched` 表示未命中，`skipped` 需区分未选择、缺少前提或选中后跳过。超时或失败时停下。每步默认 600000 毫秒，可用 `JIM_LOCAL_TIMEOUT_MS` 调整。只保存汇总，不上传原始日志。

### 真实菜单验收

在同级 server 与 admin 使用专用空库、临时 Redis 和合成账号。先以 `DB_HOST=127.0.0.1`、`DB_NAME=jim_admin_local`、`DB_SYNCHRONIZE=false` 执行后端 `pnpm bootstrap:local`。只在隔离环境启动后端，允许来源 `http://127.0.0.1:18859`。前端设置 `VITE_ADMIN_PROXY_TARGET` 指向该后端的本机地址，用 `pnpm exec vite --host 127.0.0.1 --port 18859 --strictPort` 启动。确认端口归属和两个代理路径 `/admin`、`/admin/realtime/ws` 均指向同一进程。

在 admin 使用同一套本机数据库和 Redis 环境变量（显式设置 `REDIS_HOST=127.0.0.1`、`REDIS_PORT`、专用 `REDIS_KEY_PREFIX`，按需传入 `REDIS_PASSWORD`）、临时 `BOOTSTRAP_USERNAME` 和 `BOOTSTRAP_PASSWORD`。验收环境提供 Playwright，系统 Chrome 可设 `JNA_BROWSER_CHANNEL=chrome`。仅向测试进程传入 `JIM_LIVE_MENU=1` 后执行 `node test/live-menu.mjs`。脚本从专用 Redis 读取本次登录挑战并通过界面提交，预期初始 default、platform、demo 分别有 44、49、6 个页面。种子变化时先核对菜单差异。

分别检查中文桌面与英文窄屏下的路由、接口错误、页面内容、整页溢出、组织标题和列名、平台 AI 用量请求边界。隐藏路由也计入访问次数。同一路径按账号和语言重复统计。新增、编辑、删除、导入导出、审批与撤权需另做操作验收。完成后关闭测试服务并清理临时凭据。

## 业务操作验收

用临时供应商模板填入三行，一行缺名称，另两行同名。预览应显示 3 行数据和 2 处错误，下载报告并核对 Excel 第 2、4 行。错误数与出错行数可能不同。修正后核对预计新增记录数。主从单据多行属于同一组时只新增一张单据。模拟中断后在导入历史中继续原失败任务，回读进度与实际数据，确认成功记录没有重复。

用同一份规格比对 `pnpm jim import-plan spec.json` 和开发 MCP `inspect_import` 的 `valid`、`enabled`、`previewCounts` 与 `recovery`。计划只检查规格。实际预览有错时按非空数据行和错误数分别展示，全部有效时按将新增的记录数展示，主从单据按组计数。任务失败后先查历史和进度，确认原任务为 `failed` 再按原任务重试并回读，避免重复提交。

只在隔离环境使用合成账号和本机接收器。申请人首次催办后重复提交，检查一小时内只有一条提醒，待办数不变。将结果未知的投递分别处理为补发和停止，检查重复操作、过期版本与任务办结后的投递次数。撤销角色或 OAuth 授权后，用原会话或原令牌重试，并核对实际写入数。

## 单机和多实例部署

同一份后端构建支持三种启动方式。先执行 `pnpm build`，为每个进程设置环境变量，再分别运行 `pnpm jim runtime` 和 `pnpm start:prod`。

| APP_ROLE | HTTP 和 WebSocket | 队列、计时器与后台扫描 |
| --- | --- | --- |
| `all`（默认） | 开启 | 开启 |
| `api` | 开启 | 关闭 |
| `worker` | 不监听端口 | 开启 |

已有单机项目无需改配置。拆分时先启动一个 Worker、两个不同端口的 API。三个进程共用 MySQL、Redis 数据库和键前缀，以及签名密钥、加密配置和 OAuth 公开地址。负载均衡器转发 HTTP 和 WebSocket 升级请求，入口保持同一来源。不要把 Worker 加入 HTTP 探活列表。监控任务排队时长、执行记录和投递回执，单靠 API 正常无法判断后台消费正常。

拆分模式必须设置 `SHARED_FILE_ROOT`，指向各节点已挂载的同一私有可读写目录。使用绝对路径，不能经过符号链接或指向文件系统根目录。单机默认沿用 `deploy/data/files`。切换前备份并迁移原目录，保持相对对象名不变。租户现有云存储配置仍生效，本地历史文件和回退路径也须可用。检查目录存在无法证明跨机共享，需从 A 上传、B 下载并核对字节。

`pnpm jim runtime` 与开发 MCP `inspect_runtime` 只读核对本地配置。进程环境优先于项目的 `.env`。返回 `valid`、`role`、`http`、`background`、`storage` 和 `issues`，不返回密钥或目录。即使配置通过，`runtimeVerified` 仍为 false。

数据库升级使用独立迁移步骤。API 和 Worker 启动时不运行迁移。本机专库的 `pnpm migration:local` 按库加连接锁，竞争失败时先核对前一个执行者的迁移历史。不要直接重放已部分提交的 DDL。回退时先摘流、等待在途任务结束，保留相同数据源和共享目录，改回单个 `all` 进程并核对登录、文件和任务。

### 隔离验收

仅在一次性开发环境运行。使用专门启动的回环 MySQL、Redis 和随机凭据，禁止连接日常开发或生产资源。为每组 E2E 分配不同的 `DB_TEST_NAME`，Redis 测试前缀按测试库生成。使用同一测试库或固定浏览器端口的脚本仍需串行。

1. 在 server 以开发模式引导临时 `jim_admin_local`，保留本次临时引导凭据。设置 `DB_HOST` 和 `REDIS_HOST` 为 `127.0.0.1`，使用非默认端口。仅向验收进程传入 `JIM_CLUSTER_TEST=1`、独占的 `REDIS_KEY_PREFIX=cluster-local1:` 和已创建的私有 `SHARED_FILE_ROOT`。先停止同库其他消费者。
2. 构建后运行 `node test/runtime-cluster.mjs`。脚本会在临时库启用实时通信、创建合成文件和健康任务。它先测单机，再启动两个 API 与两个 Worker，检查跨节点票据与注销、文件、重复任务、节点退出和 Redis 短时断连。40 次请求的本地采样仅供比较。清理本次临时环境，切勿保留验证码、凭据或原始日志。
3. 单独进行浏览器验收时，可给本地测试代理的成功响应加 `X-Jim-Test-Node: a` 或 `b`。按真实菜单验收说明运行 admin 的 `node test/live-menu.mjs`，另传 `JIM_LIVE_NODES=2` 要求每个租户和宽度都访问到两台节点。仅验收代理添加标记，生产服务无需暴露拓扑。

### 摘流与消费者诊断

单机仍用 `APP_ROLE=all`。可选设置 `SHARED_VOLUME_ID`，并在共享目录根部预先放置内容相同的普通文件 `.jim-volume`。标识限 8–80 位英文字母、数字、下划线或短横线，不能使用凭据。缺失、符号链接或不匹配会阻止启动。相同标识只用于防止挂错卷，跨机共享还需在不同主机间上传、回读并核对文件字节和权限。

滚动升级前核对迁移是否向后兼容、会话密钥、队列载荷和文件路径。先从代理移除该节点，再发送 SIGTERM。HTTP 入口拒绝新请求并返回 503，停止接入新的实时连接，给已进入应用的 HTTP 请求最多 30 秒的等待时间，随后进入 Nest 关闭流程。Worker 沿用队列关闭机制，编排器还需为在途作业留出时间。新节点的 `/health` 恢复后才接流。旧版本无法读取新数据时停止混跑，先在隔离环境验证快照恢复。

在本机执行 `pnpm jim runtime --live` 或在非离线模式调用开发 MCP `inspect_runtime` 并传入 `{"live":true}`。两个入口只读本机 Redis 的聚合数据，不接受目标地址。无参数时仍离线。Worker 每 5 秒采样，心跳有效期 20 秒。

| worker.state | 可以确认的情况 |
| --- | --- |
| recent | 近期至少一个消费者采样成功。waiting 和 active 为队列计数，oldestMs 为队首等待作业自创建以来的毫秒数，failures 为该 Redis 前缀累计记录的处理失败事件数，重试可能产生多次事件 |
| missing | 可以读取 Redis，但心跳不存在。核对前缀、启动时间与消费者状态 |
| unknown | 配置无效、非回环地址、Redis 无法读取或样本格式错误，不能推断队列为空 |

心跳无法证明所有进程健康，也不覆盖尚未进入队列的数据库记录。检查业务表、发件箱和回执后再判断是否完成。外部结果未知时保留人工核对。

### 故障演练命令

沿用上方隔离验收条件，每条命令均在 server 运行。先构建一次，整个演练期间不要重建运行中的 dist。可使用现有 Compose 为每套环境指定独立项目名、端口和数据卷。真实菜单与混合负载使用全量示例模板，首次引导前开启开发代码生成。不要给已有租户自动增加菜单权限。

| 命令 | 验收要点 |
| --- | --- |
| `node test/runtime-cluster.mjs browser` | 设置 `JIM_LIVE_MENU=1`、`CODEGEN_ENABLED=true`、两个生成根目录及可选的独占端口 `JIM_LIVE_PORT`。同级 admin 需安装依赖并能使用 Playwright 和 Chrome。脚本启动双 API、双 Worker 与仅监听回环地址的 Vite 代理，自动检查两种语言、宽度和节点 |
| `node test/runtime-cluster.mjs recover` | 需要 supplier 示例。并发提交同一工作簿，分别在写入前、首行提交后和队列确认前终止执行者。验证剩余消费者接管、任务游标、行数、心跳过期与恢复、WebSocket 重新鉴权。先运行默认集群脚本启用实时通信 |
| `node test/runtime-cluster.mjs upgrade` | 将可信的旧版构建、package.json 和旧版 test/runtime-node.mjs 按原目录放入 node_modules/.jim-previous。仅用于两版共用依赖且数据兼容的场景。核对混跑、回退单机与积压导入 |
| `node test/runtime-cluster.mjs outage` | 阻断两个 API 和 Worker 到同一 MySQL 或 Redis 的连接，再恢复并回读业务结果 |
| `node test/runtime-cluster.mjs handover` | 仅在另有一次性本机副本时设置 `JIM_NEXT_DB_PORT` 和 `JIM_NEXT_REDIS_PORT`，两端使用相同测试凭据。看到 READY_FOR_HANDOVER 后核对复制位置、隔离原主并提升测试副本，180 秒内输入 PROMOTED。脚本只验证应用，不代做切换 |
| `node test/runtime-cluster.mjs load` | 只使用含 supplier 的全量合成快照，恢复到独立测试实例。DB_NAME 和 DB_USER 必须同名，例如 jimload123_test。账号只授权该测试库。使用独立 Redis、REDIS_KEY_PREFIX=cluster-jimload123: 和私有临时目录。长测命令拒绝开发库。默认每种模式 3 轮，每轮 1800 秒，可用 `JIM_SAMPLE_ROUNDS`、`JIM_SAMPLE_SECONDS` 缩短。测试令牌寿命应覆盖一轮，独立环境每分钟 IP 限额应容纳约 1200 次请求。ms 数组依次为 P50、P95、P99。请求按固定间隔发出，吞吐仅用于同负载对照，资源合计含消费者 |

构建后设置 `JIM_RECOVERY_E2E=1` 运行 `pnpm test:e2e` 可跨进程竞争审批认领。带已生成巡检模块的独立项目在同一开关下运行巡检专项，还可复验计时器竞争。常规安装无需上述测试开关。结束后停止专用服务，清理本轮临时凭据、旧版构建和隔离数据。
