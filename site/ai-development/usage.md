# Token 消耗实测

## 一次查询能省多少输入

要回答「审批明细如何省略金额」时，可以先读审批章节。以下是一次固定版本的资料输入对照，保留命令输出的完整 JSON。

```bash
node dist/scripts/jim.js read approval --lang zh
node dist/scripts/jim.js read approval --lang en
```

|资料版本|全文|按需读取|减少|
|---|---:|---:|---:|
|中文 `dd06365e`|3,529|456|3,073（87.1%）|
|英文 `d9b3cb5b`|2,874|374|2,500（87.0%）|

在 `server/.agents/skills/jim-crud/references/` 找对应语言的指南。用 LF 换行，按 `tiktoken 0.14.0` 的 `o200k_base` 分别计数。先核对命令返回的版本。MCP 的等价调用是 `read_guide`，参数为 `topic=approval` 和语言。

2026-12-21 在后端 `b25fc0e` 复测。历史版 `75d7f474`、`2b0d97f9` 分别是 3,183 → 366 和 2,603 → 314，不能混用不同版本。先完成 `pnpm build`，使用具备 `tiktoken==0.14.0` 的 Python 环境在 `server` 中运行。

```python
from pathlib import Path
import json
import subprocess
import tiktoken

encoding = tiktoken.get_encoding("o200k_base")
for lang in ("zh", "en"):
    path = Path(f".agents/skills/jim-crud/references/guide.{lang}.md")
    guide = path.read_text(encoding="utf-8")
    raw = subprocess.check_output(
        ["node", "dist/scripts/jim.js", "read", "approval", "--lang", lang],
        text=True, encoding="utf-8"
    )
    result = json.loads(raw)
    assert result["next"] is None
    print(lang, result["version"][:8], len(encoding.encode(guide)), len(encoding.encode(raw)))
```

## 一次交付怎么量 {#experiment}

<span id="一次交付怎么量"></span>

用[同一份需求](../quick/assistant)分别记录初始提示、工具定义、资料、回复、失败重试和验收。按通过验收的任务数计算平均用量，同时公布失败次数。上表只测资料读取，不能换算成整项任务成本或对其他框架的提效比例。[比较方法](./intro)。

### 每个批次只比较一道题

从[客户档案需求](./intro)开始。D1 客户脱敏与导出、D2 设备审批和升级、D3 模拟库存、D4 双站点内容、D5 工单模拟回执分别统计。同一轮四组共用需求、数据种子、隐藏验收标准和预设答疑。

| 组 | 起点 | 可归因的对比 |
| --- | --- | --- |
| A | 相当的 NestJS 与 Vue 基础工程，保留常规 AI 工具和组件 | 常规基线 |
| B | Jim 基础工程、CLI 和生成器，禁用 Jim Skills 与开发 MCP | AB 对比底座及自带工具 |
| C | B 加项目 Skills | BC 单独看 Skills |
| D | C 加开发 MCP | CD 看 MCP 增量，AD 看整体 |

预先记录模型快照、推理强度、上下文上限、客户端、代码版本、工具权限、网络、硬件、依赖缓存、预算与修复上限。核实 B 不会自动发现项目 Skills，C、D 实际加载。轮换四组执行顺序。每次重建工作区、会话、数据库与 Redis 前缀。记录平台缓存命中、摘要、子调用、工具、人工干预和时间。四组均不得看到隐藏测试或前次答案。

每题先做 3 轮探索，再独立完成至少 5 轮正式测试。保留失败、超时和预算内重试，修复计入原尝试。补测只按预先约定的完整批次进行。独立复查迁移、类型、构建、测试、双语界面、越权拒绝、租户隔离、脱敏和导出。人工帮助修复记为受助。安全项失败时对应对比不得宣称节省。

### 离线生成报告

从客户端或模型服务导出逐请求用量，原始记录私下留存。输入和输出合计包含工具上下文及重试，选填 `cached` 和 `reasoning` 仅作其中的明细。请求编号全局匿名去重。缺失用量填 `complete: false`，不要猜测。每个任务、模型、阶段、版本单独建文件。下方**合成自测**保存成不纳入 Git 的 `sample.json`，从 [Skills 仓库](https://github.com/Jim-NestJS-Admin/skills)执行。

```json
{
  "batch": "synthetic-example",
  "model": "test-only",
  "task": "sample",
  "phase": "pilot",
  "planned": 1,
  "rounds": [{
    "id": 1,
    "A": { "status": "independent", "safe": true, "complete": true, "requests": [{"id":"a1","input":10,"output":2}] },
    "B": { "status": "assisted", "safe": true, "complete": true, "requests": [{"id":"b1","input":10,"output":2}] },
    "C": { "status": "failed", "safe": true, "complete": true, "requests": [{"id":"c1","input":10,"output":2}] },
    "D": { "status": "independent", "safe": true, "complete": false, "requests": [] }
  }]
}
```

```bash
node --test tests/usage.test.mjs
node tools/usage.mjs sample.json
```

预期 `A.total` 为 12，不显示降幅。正式数据设置 `phase` 为 `formal`，`planned` 为预先登记的轮数，包含每一轮。`safe` 表示所有适用安全检查通过，`independent` 要求全项通过且无人介入。

| 任务及版本 | 分组 | 通过/尝试 | 独立通过 | 中位数与范围 | 每次独立成功用量 | 配对数与降幅中位数 |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | A–D | 待测 | 待测 | 待测 | 待测 | 待测 |

双方独立成功时先逐轮计算 `（基准组 − 对照组）/ 基准组 × 100`，再取中位数，保留负值。全部尝试的总 Token 除以独立成功数，缺读数或零成功时不报成本。预跑、缺读数、安全失败或不足 5 对独立成功时 `medianPercent` 为空。`lowerUsage` 还要求中位数为正、独立通过率至少 80% 且不低于基准、含失败成本更低。发布前仍需人工复核证据和控制条件。Token 统计不能直接推算金额。
