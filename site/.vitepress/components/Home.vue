<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { sections } from '../data/manual.mjs'
import { approvalLookup } from '../data/measurements.mjs'
const pluginStep = ref('before')
const { lang } = useData()
const en = computed(() => lang.value.startsWith('en'))
const t = (cn: string, us: string) => (en.value ? us : cn)
const href = (page: string) => withBase((en.value ? '/en/' : '/') + page + '.html')
const project = ref('my-erp')
const selected = ref(['member', 'supplier'])
const options = [
  ['cms', '内容管理', 'CMS'],
  ['member', '会员', 'Members'],
  ['order', '订单示例', 'Orders'],
  ['supplier', '供应商', 'Suppliers'],
]
const implied = computed(() => selected.value.includes('member'))
const modules = computed(() =>
  options.map((o) => o[0]).filter((id) => selected.value.includes(id) && !(id === 'cms' && implied.value)),
)
const command = computed(() =>
  /^[a-zA-Z0-9][\w-]{0,63}$/.test(project.value)
    ? 'pnpm jim init ../' +
      project.value +
      (modules.value.length ? ' --modules "' + modules.value.join(',') + '"' : '') +
      ' --setup'
    : '',
)
const copied = ref('')
async function copy() {
  try {
    await navigator.clipboard.writeText(command.value)
    copied.value = command.value
  } catch {
    document.querySelector<HTMLElement>('#jim-command')?.focus()
  }
}
const dashboard = computed(() => withBase('/images/guides/dashboard-' + (en.value ? 'en' : 'zh') + '.jpg'))
const viewer = ref<HTMLDialogElement>()
const lookup = computed(() => approvalLookup[en.value ? 'en' : 'zh'])
const count = (n: number) => n.toLocaleString('en-US')
const paths = [
  [
    'quick/manual',
    '手动开发',
    'By hand',
    '从实体和迁移开始，写接口、表格和权限规则。',
    'Write the entity, migration, API, table and permission rules.',
  ],
  [
    'quick/generate',
    '生成器开发',
    'Code generator',
    '填写字段规格，核对生成文件和差异，再应用到项目。',
    'Define fields and review the generated changes before applying them.',
  ],
  [
    'quick/assistant',
    'AI 开发',
    'AI development',
    '描述需求，让 Agent 检查现有模块，预览变更后再生成。',
    'Describe the feature. Have your agent check existing modules and preview changes.',
  ],
]
const handbooks = sections.filter(([, , pages]) =>
  pages.some(([path]) =>
    ['backend/request', 'frontend/frontend', 'components/library', 'generator/codegen'].includes(path),
  ),
)
const features = [
  [
    'modules/plugins',
    '业务插件即装即用',
    'Install business plugins',
    '在后台安装签名插件，自动准备业务表和菜单。启用并授权后即可使用，无需重新编译主站。',
    'Install signed plugins to prepare tables and menus. Enable them and grant access without rebuilding the host.',
  ],
  [
    'cli/create',
    'CLI 按需创建项目',
    'Start from the CLI',
    '按需选择会员、CMS 或供应商，预览依赖后导出独立项目。',
    'Select members, CMS or suppliers and preview the dependency list before export.',
  ],
  [
    'deployment/scale',
    '从单机到分布式',
    'Distributed deployment',
    '默认单机。按需拆分订单微服务、增加 API 实例，跟着教程把请求分到两台主机。',
    'Start on one host. Run orders as a microservice, add API instances and route requests across two hosts.',
  ],
  [
    'components/page-settings',
    '通用 CRUD 与页面配置',
    'Reusable CRUD pages',
    '先调列顺序和表单布局，特殊显示再写插槽。',
    'Reorder columns and fields in settings. Use slots for special cases.',
  ],
  [
    'permission/access',
    '多租户与字段权限',
    'Tenant and field permissions',
    '给同事开放本组织的数据，同时隐藏手机号和成本。',
    'Limit a role to its organization and hide phone numbers and costs.',
  ],
  [
    'workflow/workflow',
    '可视化表单与审批',
    'Forms and approvals',
    '配置提交、驳回、重新送审与并行审批。',
    'Design submission, rework and parallel approval steps.',
  ],
  [
    'composition/recovery',
    '跨模块业务编排',
    'Business orchestration',
    '跟踪每一步的结果，处理超时、重试和补偿。',
    'Track each step, handle timeouts and compensate for partial work.',
  ],
  [
    'cms/sites',
    '多站点 CMS 与独立会员',
    'Sites and members',
    '按域名管理内容，分开管理后台账号和网站会员。',
    'Manage content by domain and keep member accounts separate from staff.',
  ],
  [
    'backend/contracts',
    '全栈 TypeScript',
    'TypeScript throughout',
    '后端导出 OpenAPI，前端生成客户端与类型。',
    'Export OpenAPI from NestJS and generate a typed client for Vue.',
  ],
]
</script>

<template>
  <main class="jim-home">
    <section class="intro">
      <div>
        <a class="release" :href="href('changelog/releases')">
          v1.1.0 · {{ t('最新稳定版', 'Latest stable release') }} →
        </a>
        <h1>
          {{ t('按需组装后台', 'Build a modular admin app') }}
          <em>{{ t('用 AI 开发业务', 'with your AI agent') }}</em>
        </h1>
        <p>
          {{
            t(
              '基于 NestJS 和 Vue 3 的多租户后台。用 CLI 创建项目，在后台安装和升级业务插件。开发 MCP 辅助生成代码，业务 MCP 按用户权限查数据。',
              'A multi-tenant NestJS and Vue 3 admin. Start with the CLI and install plugins in the UI. Generate code with development MCP and query data with business MCP under user permissions.',
            )
          }}
        </p>
        <nav :aria-label="t('开始使用', 'Get started')">
          <a class="primary" :href="href('guide/start')">{{ t('本地快速启动', 'Quick start') }} →</a>
          <a class="secondary" :href="href('ai-development/intro')">{{ t('AI 开发入门', 'AI guide') }}</a>
          <span class="more-links">
            <a :href="href('modules/plugins')">{{ t('插件系统', 'Plugins') }}</a>
            <a :href="href('guide/demo')">{{ t('预览与下载', 'Preview & download') }}</a>
          </span>
        </nav>
      </div>
      <div class="dashboard">
        <button
          type="button"
          aria-haspopup="dialog"
          :aria-label="t('放大工作台截图', 'Enlarge dashboard screenshot')"
          @click="viewer?.showModal()"
        >
          <img
            :src="dashboard"
            width="1131"
            height="946"
            fetchpriority="high"
            :alt="
              t(
                '工作台示例，展示功能分布、服务状态、最近动态和快捷入口',
                'Sample dashboard with page groups, service status, recent activity and quick links',
              )
            "
          />
        </button>
        <dialog ref="viewer" :aria-label="t('工作台示例', 'Sample dashboard')" @click.self="viewer?.close()">
          <button type="button" autofocus :aria-label="t('关闭', 'Close')" @click="viewer?.close()">×</button>
          <img
            :src="dashboard"
            width="1131"
            height="946"
            loading="lazy"
            :alt="t('工作台示例数据', 'Dashboard with sample data')"
          />
        </dialog>
      </div>
    </section>
    <section class="usage" id="skills">
      <div>
        <small>Skills · {{ t('单次查询实测', 'One measured lookup') }}</small>
        <h2>
          {{ t('节省', 'Save') }}
          <em>{{ Math.round((1 - lookup.topic / lookup.full) * 100) }}%</em>
          {{ t('输入 Token', 'of input tokens') }}
        </h2>
        <p>
          {{
            t(
              '询问“审批明细怎样省略金额”时，Agent 只需读取审批章节。这里仅统计资料输入，完整开发任务的节省率仍待验证。',
              'For a question about omitting amounts from approval lines, the agent can read just the approval topic. This measures input from the guide alone. Overall development savings remain unverified.',
            )
          }}
        </p>
        <nav :aria-label="t('了解实测', 'About the measurement')">
          <a :href="href('ai-development/usage')">{{ t('复现实测', 'Reproduce the test') }} →</a>
          <a :href="href('ai-development/intro') + '#compare'">
            {{ t('对比常规 AI 开发', 'Compare AI workflows') }} →
          </a>
        </nav>
      </div>
      <div class="chart">
        <div class="bar">
          <span>{{ t('指南全文', 'Full guide') }}</span>
          <span><i /></span>
          <b>{{ count(lookup.full) }}</b>
        </div>
        <div class="bar">
          <span>{{ t('按需读取', 'One topic') }}</span>
          <span><i :style="{ width: (lookup.topic / lookup.full) * 100 + '%' }" /></span>
          <b>{{ count(lookup.topic) }}</b>
        </div>
        <span>
          <strong>
            {{ t('本次节省', 'Saved') }} {{ count(lookup.full - lookup.topic) }}
            {{ t('个 Token', 'tokens') }} · {{ ((1 - lookup.topic / lookup.full) * 100).toFixed(1) }}%
          </strong>
          <br />
          {{ t('中文指南', 'English guide') }} · {{ lookup.version }} · o200k_base
        </span>
      </div>
    </section>
    <section class="overview">
      <h2>{{ t('一个项目，三种开发方式', 'One project, three ways to build it') }}</h2>
      <p>
        {{
          t(
            '同一份需求，可以手写代码、使用生成器，也可以交给 AI 开发。三种方式共用一套验收标准。',
            'Build the same feature by hand, with the generator or with AI. All three paths share the same acceptance tests.',
          )
        }}
      </p>
      <a :href="href('quick/prepare')">{{ t('准备开发环境', 'Prepare the project') }} →</a>
      <div class="features paths">
        <a
          v-for="item in paths"
          :key="item[0]"
          :class="{ featured: item[0] === 'quick/assistant' }"
          :href="href(item[0])"
        >
          <h3>{{ item[en ? 2 : 1] }} →</h3>
          <p>{{ item[en ? 4 : 3] }}</p>
        </a>
      </div>
    </section>
    <section class="advantages">
      <h2>{{ t('项目优势', 'What you can reuse') }}</h2>
      <div class="features">
        <a v-for="(item, i) in features" :key="item[0]" :href="href(item[0])">
          <small>{{ String(i + 1).padStart(2, '0') }}</small>
          <h3>{{ item[en ? 2 : 1] }} ↗</h3>
          <p>{{ item[en ? 4 : 3] }}</p>
        </a>
      </div>
    </section>
    <section id="build" class="build">
      <div>
        <small>Jim CLI</small>
        <h2>{{ t('按需安装业务模块', 'Choose your modules') }}</h2>
        <p>
          {{
            t(
              '框架和文件中心随项目创建。选择会员会自动带入 CMS。在已构建的 server 目录预览计划，确认路径和依赖后才追加 --apply。',
              'The core and files are included. Members require CMS. Run the preview in a built server checkout. Add --apply only after checking the path and dependencies.',
            )
          }}
        </p>
        <label>
          {{ t('项目名称', 'Project name') }}
          <input v-model="project" maxlength="64" spellcheck="false" />
        </label>
        <div class="opts">
          <label v-for="o in options" :key="o[0]">
            <input
              type="checkbox"
              :checked="selected.includes(o[0]) || (o[0] === 'cms' && implied)"
              :disabled="o[0] === 'cms' && implied"
              @change="
                selected = selected.includes(o[0])
                  ? selected.filter((id) => id !== o[0])
                  : [...selected, o[0]]
              "
            />
            {{ o[en ? 2 : 1] }}
          </label>
        </div>
      </div>
      <div class="terminal">
        <div class="top">
          <span class="dots" aria-hidden="true">● ● ●</span>
          Jim CLI
          <span>{{ t('计划预览', 'Plan preview') }}</span>
        </div>
        <div class="screen">
          <code id="jim-command" tabindex="0" aria-live="polite">
            {{
              command ||
              t(
                '请以英文字母或数字开头，只用字母、数字、下划线和连字符。',
                'Use letters, numbers, _ and -. Start with a letter or number.',
              )
            }}
          </code>
          <ul v-if="command">
            <li>{{ t('基础框架 · 权限 · 表单审批', 'Core · Permissions · Approvals') }}</li>
            <li>{{ t('文件中心', 'Files') }}</li>
            <li v-for="o in options.filter((item) => modules.includes(item[0]))" :key="o[0]">
              {{ o[en ? 2 : 1] }}
            </li>
            <li v-if="implied">CMS ← {{ t('会员依赖', 'Required by members') }}</li>
          </ul>
          <nav :aria-label="t('使用 Jim CLI', 'Use Jim CLI')">
            <button class="primary" :disabled="!command" @click="copy">
              {{ copied === command && command ? t('已复制', 'Copied') : t('复制命令', 'Copy command') }}
            </button>
            <a :href="href('cli/create')">{{ t('查看 CLI 手册', 'Read the CLI guide') }} →</a>
          </nav>
        </div>
      </div>
    </section>
    <section class="walk">
      <div>
        <small>01 · {{ t('插件系统', 'Business plugins') }} · .jim</small>
        <h2>
          {{ t('在后台安装和升级', 'Install and upgrade') }}
          <em>{{ t('业务插件', ' plugins') }}</em>
        </h2>
        <p>
          {{
            t(
              '进入「平台管理 → 插件管理」，上传签名包，安装并启用履约订单。用同一笔 QA-001 练习升级和回滚，验证保存过的数量仍然保留。',
              'In Platform → Plugin management, upload, install and enable the signed orders plugin. Use QA-001 to check that saved quantities survive an upgrade and rollback.',
            )
          }}
        </p>
        <nav :aria-label="t('插件系统', 'Plugin guides')">
          <a :href="href('modules/plugins')">{{ t('跟着后台安装和升级', 'Install in the UI') }} →</a>
          <a :href="href('modules/plugin-development')">{{ t('开发自己的插件', 'Build a plugin') }} →</a>
        </nav>
      </div>
      <div class="gallery">
        <a :href="href('modules/plugins') + (pluginStep === 'before' ? '#install' : '#upgrade')">
          <img
            class="plugin-preview"
            :src="withBase('/images/guides/plugin-' + pluginStep + '-' + (en ? 'en' : 'zh') + '.png')"
            :alt="
              pluginStep === 'before'
                ? t('插件上传后等待安装', 'Uploaded plugin ready to install')
                : t('在线升级后的插件', 'Plugin after upgrade')
            "
          />
        </a>
        <nav :aria-label="t('切换插件截图', 'Plugin screenshots')">
          <button type="button" :aria-pressed="pluginStep === 'before'" @click="pluginStep = 'before'">
            {{ t('上传后', 'After upload') }}
          </button>
          <button type="button" :aria-pressed="pluginStep === 'after'" @click="pluginStep = 'after'">
            {{ t('升级后', 'After upgrade') }}
          </button>
        </nav>
      </div>
    </section>
    <section class="walk">
      <div>
        <small>02 · {{ t('开发 MCP', 'Development MCP') }} · stdio</small>
        <h2>{{ t('用自己的 AI Agent 开发', 'Connect your coding agent') }}</h2>
        <p>
          {{
            t(
              '在项目中安装 Skills，连接本机开发工具。先用离线模式读取指南、检查依赖，再按需切换到完整模式预览代码。',
              'Install Skills in your project. Read guides and inspect dependencies offline, then switch to full mode to preview code.',
            )
          }}
        </p>
        <a :href="href('dev-mcp/connect')">{{ t('连接开发 MCP', 'Connect development MCP') }} →</a>
      </div>
      <div class="sample">
        <small>{{ t('第一次测试 · 只读', 'First test · Read only') }}</small>
        <p>
          {{
            t(
              '“调用 module_dependencies 查询 member 的依赖，告诉我安装顺序。不要修改文件。”',
              '“Call module_dependencies for member and tell me the installation order. Leave all files unchanged.”',
            )
          }}
        </p>
        <code>cms → member</code>
      </div>
    </section>
    <section class="walk">
      <div>
        <small>03 · {{ t('业务 MCP', 'Business MCP') }} · Streamable HTTP</small>
        <h2>{{ t('让 AI 使用你授权的数据', 'Choose what AI can access') }}</h2>
        <p>
          {{
            t(
              '通过 OAuth 连接后端 /mcp，在当前租户中按组织、角色、数据范围和字段权限查询。高风险操作需要服务端确认。',
              'Authorize /mcp with OAuth. Queries respect tenant, organization, role, data and field permissions. High-risk actions require server confirmation.',
            )
          }}
        </p>
        <a :href="href('mcp/mcp')">{{ t('完成第一次业务查询', 'Run your first query') }} →</a>
      </div>
      <div class="sample">
        <small>{{ t('用测试租户验证', 'Check with a test tenant') }}</small>
        <p>
          {{
            t(
              '“查询前五条我能读取的系统参数，只列出键名，不显示参数值，不修改数据。”',
              '“Show the first five system parameter keys I can read. Omit values and leave all records unchanged.”',
            )
          }}
        </p>
        <code>list_resources → describe_resource → query</code>
      </div>
    </section>
    <section class="build">
      <div>
        <h2>{{ t('源码下载', 'Source code') }}</h2>
        <p>
          {{
            t(
              '把 server 和 admin 放在同一级目录。按需安装 Skills。',
              'Check out server and admin side by side. Install Skills when needed.',
            )
          }}
        </p>
      </div>
      <div>
        <nav>
          <a
            v-for="name in ['server', 'admin', 'skills', 'doc']"
            :key="name"
            :href="'https://github.com/Jim-NestJS-Admin/' + name"
          >
            {{ name }} ↗
          </a>
        </nav>
      </div>
    </section>
    <section class="included">
      <h2>{{ t('开发手册', 'Developer handbooks') }}</h2>
      <div class="topics">
        <article v-for="section in handbooks" :key="section[0]">
          <h3>{{ section[en ? 1 : 0] }}</h3>
          <a v-for="item in section[2]" :key="item[0]" :href="href(item[0])">{{ item[en ? 2 : 1] }}</a>
        </article>
      </div>
      <a :href="href('reference/modules')">{{ t('查看全部功能', 'View the feature map') }} →</a>
    </section>
    <section class="cases">
      <h2>{{ t('完整实战教程', 'End-to-end tutorials') }}</h2>
      <nav>
        <a
          v-for="item in sections.find((s) => s[0] === '完整实战教程')?.[2]"
          :key="item[0]"
          :href="href(item[0])"
        >
          {{ item[en ? 2 : 1] }} →
        </a>
      </nav>
    </section>
  </main>
</template>

<style scoped>
.jim-home {
  --accent: var(--vp-c-brand-1);
  max-width: 1184px;
  margin: auto;
  padding: 0 32px 80px;
  line-height: 1.65;
}
section {
  padding: 54px 0;
  scroll-margin-top: 72px;
}
.build {
  grid-template-columns: 1.13fr 1fr;
  align-items: center;
  gap: 56px;
  display: grid;
}
.usage,
.intro {
  grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.12fr);
  align-items: center;
  gap: 48px;
  display: grid;
}
.intro {
  padding: 64px 0 52px;
}
.more-links {
  gap: inherit;
  display: inline-flex;
}
.release {
  color: var(--accent);
  font-size: 14px;
  font-weight: 650;
  display: inline-block;
}
.intro em {
  display: block;
}
.intro p {
  max-width: 29em;
  margin: 0 0 25px;
  font-size: 17px;
}
.secondary {
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  padding: 9px 15px;
}
.usage {
  background: var(--vp-c-bg-soft);
  border-radius: 16px;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  padding: 32px 40px;
}
.usage h2 {
  margin: 5px 0;
  font-size: clamp(22px, 2.1vw, 29px);
}
.usage em {
  white-space: nowrap;
  font-size: 1.42em;
  font-weight: 800;
}
.usage p {
  margin-bottom: 12px;
}
.usage small,
.walk small,
.build small {
  font-size: 14px;
  font-weight: 640;
}
.usage a,
.overview > a,
.included > a,
.build > div > a {
  color: var(--accent);
  font-weight: 600;
}
.usage a:hover,
.overview > a:hover,
.walk a:hover,
.release:hover,
.build > div > a:hover {
  text-underline-offset: 4px;
  text-decoration: underline;
}
.chart {
  font-variant-numeric: tabular-nums;
  font-size: 15px;
}
.chart > span {
  color: var(--vp-c-text-2);
  font-size: 13px;
}
.bar:first-child i {
  background: var(--vp-c-text-3);
}
.features {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: 16px 32px;
  margin-top: 28px;
  display: grid;
}
.features a {
  border-top: 1px solid var(--vp-c-divider);
  padding: 16px 0 0;
}
.features h3 {
  font-size: 18px;
}
.features a:hover h3,
.included > a {
  color: var(--accent);
}
.features p {
  margin: 6px 0 16px;
  font-size: 15px;
}
.overview {
  padding-bottom: 0;
}
.paths a {
  border-top: 2px solid var(--vp-c-divider);
  padding: 12px 16px 0;
}
.paths .featured {
  background: var(--vp-c-brand-soft);
  border-color: var(--accent);
  border-radius: 0 0 12px 12px;
}
.paths .featured h3 {
  color: var(--accent);
  font-weight: 750;
}
.top,
nav,
.opts {
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  display: flex;
}
h1 {
  text-wrap: balance;
  letter-spacing: -0.045em;
  margin: 14px 0 20px;
  font-size: clamp(34px, 3.8vw, 53px);
  font-weight: 780;
  line-height: 1.16;
}
em,
small {
  color: var(--accent);
  font-style: normal;
}
p {
  color: var(--vp-c-text-2);
  margin: 12px 0 22px;
}
nav a,
button {
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
}
.primary {
  color: #fff;
  background: #c40b43;
  border-radius: 9px;
  padding: 10px 18px;
}
nav a:hover,
.topics a:hover {
  color: var(--accent);
}
.primary:hover {
  color: #fff;
  background: #af073f;
}
.terminal {
  color: #f9f9fb;
  background: #191923;
  border-radius: 18px;
  font-size: 14px;
  overflow: hidden;
  box-shadow: 0 24px 50px -24px #39061970;
}
.top {
  color: #dad8e0;
  border-bottom: 1px solid #ffffff1b;
  padding: 13px 22px;
  font-size: 12px;
}
.top span:last-child {
  margin-left: auto;
}
.dots {
  color: #f79;
}
.screen {
  min-height: 290px;
  padding: 28px;
}
code {
  font: 14px/1.7 var(--vp-font-family-mono);
  overflow-wrap: anywhere;
  display: block;
}
.screen code {
  text-wrap: balance;
}
.screen ul {
  margin: 20px 0;
  list-style: none;
}
.screen li:before {
  content: '✓';
  color: #79dbad;
  margin-right: 12px;
}
.screen a {
  color: #ff96af;
}
h2 {
  letter-spacing: -0.025em;
  font-size: clamp(24px, 2.4vw, 34px);
  font-weight: 710;
  line-height: 1.3;
}
h3 {
  margin: 9px 0;
  font-size: 18px;
  font-weight: 650;
}
button:disabled {
  opacity: 0.5;
  cursor: default;
}
input:not([type]) {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  width: 56%;
  margin-left: 10px;
  padding: 6px 10px;
}
input:focus-visible {
  outline: 2px solid var(--accent);
}
.opts {
  accent-color: var(--accent);
  margin-top: 16px;
}
.opts label {
  align-items: center;
  gap: 7px;
  display: flex;
}
.topics {
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;
  margin: 26px 0;
  display: grid;
}
.walk {
  border-top: 1px solid var(--vp-c-divider);
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 54px;
  display: grid;
}
.walk h2 {
  margin-top: 12px;
}
.walk a {
  color: var(--accent);
  font-weight: 600;
  display: inline-block;
}
.sample {
  background: var(--vp-c-bg-soft);
  border-radius: 16px;
  padding: 26px;
  font-size: 15px;
}
.sample p {
  margin: 9px 0 0;
}
.sample code {
  margin-top: 18px;
}
.bar {
  align-items: center;
  gap: 12px;
  margin: 20px 0;
  display: flex;
}
.bar span:first-child {
  width: 6em;
}
.bar span:nth-child(2) {
  flex: 1;
}
.bar i {
  background: var(--vp-c-brand-1);
  border-radius: 4px;
  height: 13px;
  display: block;
}
.bar b {
  color: var(--vp-c-text-1);
  text-align: right;
  width: 3.5em;
}
@media (width<=760px) {
  .walk {
    grid-template-columns: 100%;
    gap: 14px;
  }
  .sample {
    padding: 16px;
  }
}
.topics article {
  border-top: 1px solid var(--vp-c-divider);
  padding-top: 18px;
}
.gallery a {
  display: block;
}
.gallery nav {
  justify-content: center;
  gap: 4px;
  margin-top: 16px;
}
.gallery button {
  border-radius: 8px;
  padding: 6px 9px;
}
.gallery button:hover,
.gallery button[aria-pressed='true'] {
  background: var(--vp-c-brand-soft);
  color: var(--accent);
}
.gallery img {
  aspect-ratio: 1330/700;
  object-fit: contain;
  border: 1px solid var(--vp-c-divider);
  background-color: #fff;
  border-radius: 12px;
  width: 100%;
  height: auto;
  box-shadow: 0 18px 36px -20px #371c3755;
}
.gallery .plugin-preview {
  aspect-ratio: auto;
}
.walk .gallery a {
  display: block;
}
.topics a {
  color: var(--vp-c-text-2);
  margin: 6px 0;
  font-size: 14px;
  display: block;
}
.cases {
  background: var(--vp-c-bg-soft);
  border-radius: 16px;
  padding: 30px;
}
.cases nav {
  margin-top: 18px;
}
@media (width<=960px) {
  .intro {
    text-align: center;
    grid-template-columns: 100%;
    gap: 32px;
    padding: 40px 0 32px;
  }
  .intro nav {
    justify-content: center;
  }
  .intro p {
    margin-inline: auto;
  }
  .usage {
    gap: 22px;
    padding: 24px;
  }
  .gallery {
    width: 100%;
    max-width: 680px;
    margin: 0 auto;
  }
  .build,
  .topics {
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }
}
@media (width<=760px) {
  .jim-home {
    padding: 0 21px 42px;
  }
  .build {
    grid-template-columns: 100%;
    gap: 20px;
  }
  section,
  .intro {
    padding: 32px 0;
  }
  .usage {
    grid-template-columns: 100%;
    gap: 2px;
    padding: 20px;
  }
  .chart {
    font-size: 14px;
  }
  .bar {
    gap: 4px;
    margin: 12px 0;
  }
  .intro nav {
    gap: 13px;
  }
  .intro nav a {
    font-size: 13px;
  }
  .intro .primary {
    padding-inline: 13px;
  }
  .intro .secondary {
    padding-inline: 12px;
  }
  .screen {
    min-height: 0;
    padding: 18px;
  }
  .topics {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 16px;
  }
  .gallery nav {
    gap: 0;
    margin-top: 10px;
  }
  .top {
    padding: 10px 14px;
  }
  .intro p,
  .topics h3 {
    font-size: 16px;
  }
}

.dashboard > button {
  display: block;
  width: 100%;
  cursor: zoom-in;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  box-shadow: 0 22px 52px -22px #24396250;
}
.dashboard img {
  display: block;
  width: 100%;
  height: auto;
}
.dashboard dialog {
  width: min(96vw, 1440px);
  max-width: 96vw;
  max-height: 94dvh;
  margin: auto;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: var(--vp-c-bg);
}
.dashboard dialog::backdrop {
  background: rgb(10 18 35 / 72%);
}
.dashboard dialog button {
  position: sticky;
  left: calc(100% - 44px);
  top: 6px;
  display: block;
  margin-bottom: -36px;
  width: 36px;
  height: 36px;
  font-size: 24px;
  line-height: 1;
  color: white;
  background: #172032d9;
  border-radius: 50%;
}
.dashboard dialog img {
  min-width: min(1040px, 145dvh);
}
@media (min-width: 961px) {
  .intro {
    grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
    gap: 36px;
  }
}
</style>
