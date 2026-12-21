# Token 消耗实测

## 一次查询能省多少输入

要回答「审批明细如何省略金额」时，可以先读审批章节。以下是一次固定版本的资料输入对照，保留命令输出的完整 JSON。

```bash
node dist/scripts/jim.js read approval --lang zh
node dist/scripts/jim.js read approval --lang en
```

|资料版本|全文|按需读取|减少|
|---|---:|---:|---:|
|中文 `75d7f474`|3,183|366|2,817|
|英文 `2b0d97f9`|2,603|314|2,289|

在 `server/.agents/skills/jim-crud/references/` 找对应语言的指南。用 LF 换行，按 `tiktoken 0.14.0` 的 `o200k_base` 分别计数。先核对命令返回的版本。MCP 的等价调用是 `read_guide`，参数为 `topic=approval` 和语言。

## 一次交付怎么量

用[同一份需求](../quick/assistant)分别记录初始提示、工具定义、资料、回复、失败重试和验收。按通过验收的任务数计算平均用量，同时公布失败次数。上表只测资料读取，不能换算成整项任务成本或对其他框架的提效比例。[比较方法](./intro)。
