<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { sections } from '../data/manual.mjs'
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
const preview = ref(0)
const tabs = [
  ['supplier', '供应商', 'Suppliers', 'examples/starter'],
  ['codegen', '代码生成', 'Generator', 'generator/codegen'],
  ['node-required-config', '审批设计', 'Workflow', 'workflow/workflow'],
  ['mcp-resource', '业务 MCP', 'Business MCP', 'mcp/mcp'],
  ['sites', '多语言站点', 'Sites', 'cms/sites'],
]
const inventory = ref(true)
const features = [
  [
    "modules/lifecycle",
    "业务模块可插拔",
    "Pluggable modules",
    "安装、停用或恢复模块前，先看哪些菜单、权限和依赖会变化。",
    "Review affected menus, permissions and dependencies before changing a module."
  ],
  [
    "cli/create",
    "CLI 按需创建项目",
    "Start from the CLI",
    "按需选择会员、CMS 或供应商，预览依赖后导出独立项目。",
    "Select members, CMS or suppliers and preview the dependency list before export."
  ],
  [
    "ai-development/usage",
    "AI 按需读文档",
    "Smaller prompts",
    "中文审批指南的一次查询用 366 个输入 Token，全文为 3,183 个。查看测量方法和限制。",
    "One Chinese approval lookup took 366 input tokens versus 3,183 for the full guide. See how we measured it."
  ],
  [
    "mcp/mcp",
    "两套 MCP 各有分工",
    "Two MCP services",
    "开发 MCP 预览代码，业务 MCP 按登录人的授权查询和办理业务。",
    "Preview code locally or use the business service with the signed-in user's permissions."
  ],
  [
    "quick/generate",
    "全栈代码生成器",
    "Full-stack generation",
    "用一份设备规格生成实体、迁移、接口、菜单与 Vue 页面。",
    "Turn a device specification into an entity, migration, API, menu and Vue page."
  ],
  [
    "components/page-settings",
    "通用 CRUD 与页面配置",
    "Reusable CRUD pages",
    "先调列顺序和表单布局，特殊显示再写插槽。",
    "Reorder columns and fields in settings. Use slots for special cases."
  ],
  [
    "permission/access",
    "多租户与字段权限",
    "Tenant and field permissions",
    "给同事开放本组织的数据，同时隐藏手机号和成本。",
    "Limit a role to its organization and hide phone numbers and costs."
  ],
  [
    "workflow/workflow",
    "可视化表单与审批",
    "Forms and approvals",
    "配置提交、驳回、重新送审与并行审批。",
    "Design submission, rework and parallel approval steps."
  ],
  [
    "composition/recovery",
    "跨模块业务编排",
    "Business orchestration",
    "跟踪每一步的结果，处理超时、重试和补偿。",
    "Track each step, handle timeouts and compensate for partial work."
  ],
  [
    "data-tools/excel",
    "Excel 导入导出",
    "Excel import and export",
    "先验证表头和数据，再查看导入进度与失败行。",
    "Validate a workbook and inspect progress and rejected rows."
  ],
  [
    "cms/sites",
    "多站点 CMS 与独立会员",
    "Sites and members",
    "按域名管理内容，分开管理后台账号和网站会员。",
    "Manage content by domain and keep member accounts separate from staff."
  ],
  [
    "backend/contracts",
    "全栈 TypeScript",
    "TypeScript throughout",
    "后端导出 OpenAPI，前端生成客户端与类型。",
    "Export OpenAPI from NestJS and generate a typed client for Vue."
  ]
]
</script>

<template>
  <main class="jim-home">
    <section class="intro">
      <div class="eyebrow"><img :src="withBase('/jim-logo.svg')" alt="" />Jim NestJS Admin</div>
      <h1>
        {{ t('基于 NestJS + Vue 3 的', 'NestJS + Vue 3') }}
        <em>{{ t('全栈快速开发框架', 'Full-stack framework') }}</em>
      </h1>
      <p>{{ t(
        '用 CLI 按需安装业务模块，复用多租户、权限管理和审批流程。用 Skills 与开发 MCP 生成代码，通过业务 MCP 在授权范围内查询和办理业务。',
        'Choose modules with the CLI. Reuse tenancy, access control and approvals. Generate code with Skills and development MCP, then connect business MCP to authorized operations.'
      ) }}</p>
      <nav>
        <a class="primary" :href="href('guide/start')">{{ t('快速开始', 'Quick start') }} →</a>
        <a :href="href('guide/demo')">{{ t('在线演示', 'Demo') }}</a>
        <a :href="href('ai-development/intro')">{{ t('AI 开发', 'AI guide') }}</a>
        <a href="https://github.com/Jim-NestJS-Admin">GitHub ↗</a>
      </nav>
      <div class="stack">
        <span v-for="tech in ['NestJS', 'Vue 3', 'TypeScript', 'Element Plus', 'MySQL', 'Redis']" :key="tech">{{ tech }}</span>
      </div>
      <a class="hero-preview" :href="href('examples/device')">
        <img :src="withBase('/images/guides/start-' + (en ? 'en' : 'zh') + '.png')" width="1330" height="700"
          :alt="t('设备台账实际界面，打开完整教程', 'Device register in the admin console. Open the tutorial.')" />
      </a>
    </section>
    <section class="overview">
      <h2>{{ t('项目介绍', 'About Jim') }}</h2>
      <p>{{ t('用 Jim 做一套设备管理系统，你可以先建项目，再定义设备编号、名称和状态。登录、组织、权限、表格和回收站都能直接复用。想加领用审批时，再接入工作流。', 'To build a device register, start a project and define a number, name and status. Reuse sign-in, organizations, permissions, tables and the recycle bin. Connect a workflow when you need approvals.') }}</p>
      <nav><a class="primary" :href="href('quick/prepare')">{{ t('动手开发第一个模块', 'Build your first module') }} →</a>
        <a :href="href('quick/manual')">{{ t('手动开发', 'By hand') }}</a>
        <a :href="href('quick/generate')">{{ t('用生成器', 'With the generator') }}</a>
        <a :href="href('quick/assistant')">{{ t('用 AI', 'With AI') }}</a>
      </nav>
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
        <h2>{{ t('你的项目，需要哪些能力？', 'What does your project need?') }}</h2>
        <p>
          {{
            t(
              '基础框架和文件中心随项目创建。选择会员会自动带入 CMS。',
              'The core and files are included. Members automatically add CMS.',
            )
          }}
        </p>
        <label
          >{{ t('项目名称', 'Project name') }} <input v-model="project" maxlength="64" spellcheck="false"
        /></label>
        <div class="opts">
          <label v-for="o in options" :key="o[0]">
            <input
              type="checkbox"
              :checked="selected.includes(o[0]) || (o[0] === 'cms' && implied)"
              :disabled="o[0] === 'cms' && implied"
              @change="
                selected = selected.includes(o[0])
                  ? selected.filter((x) => x !== o[0])
                  : [...selected, o[0]]
              "
            />
            {{ o[en ? 2 : 1] }}
          </label>
        </div>
      </div>
      <div class="plan">
        <code id="jim-command" tabindex="0" aria-live="polite">{{
          command ||
          t(
            '请以英文字母或数字开头，只用字母、数字、下划线和连字符。',
            'Use letters, numbers, _ and -. Start with a letter or number.',
          )
        }}</code>
        <button :disabled="!command" @click="copy">
          {{ copied === command && command ? t('已复制', 'Copied') : t('复制命令', 'Copy command') }}
        </button>
        <p>
          {{
            t(
              '在 server 目录运行，只预览计划。确认路径和依赖后才追加 --apply。',
              'Run in server for a preview. Add --apply only after checking the destination and dependencies.',
            )
          }}
        </p>
        <a :href="href('cli/create')">{{ t('查看 Jim CLI 手册', 'Read the CLI guide') }} →</a>
      </div>
    </section>
    <section class="walk">
      <div>
        <small>01 · {{ t('可插拔业务', 'Pluggable modules') }}</small>
        <h2>{{ t('停用一个模块，会影响什么？', 'What changes when a module is off?') }}</h2>
        <p>
          {{
            t(
              '试着停用库存。这个示例把库存设为采购的可选依赖。真实项目要审核变更、重新构建并重启。',
              'Try disabling inventory, an optional dependency of purchasing in this example. In a project, review, rebuild and restart.',
            )
          }}
        </p>
        <button type="button" class="primary" :aria-pressed="!inventory" @click="inventory = !inventory">
          {{ inventory ? t('停用库存模块', 'Disable inventory') : t('恢复库存模块', 'Restore inventory') }}
        </button>
        <a :href="href('modules/lifecycle')">{{ t('查看模块生命周期', 'Module lifecycle') }} →</a>
      </div>
      <div class="sample" aria-live="polite">
        <small>{{ t('模拟变更预览', 'Simulated changes') }}</small>
        <div class="flow">
          <span>{{ t('采购', 'Purchasing') }}</span
          ><i></i><span :class="{ off: !inventory }">{{ t('库存', 'Inventory') }}</span
          ><span>{{ t('供应商', 'Suppliers') }}</span>
        </div>
        <p>
          ✓ {{ t('历史采购单可查，供应商数据保留', 'Purchase history and suppliers remain available') }}
        </p>
        <p :class="{ off: !inventory }">
          {{
            inventory
              ? t('✓ 可新增依赖库存的采购单', '✓ Stock-dependent orders available')
              : t('− 暂停新增依赖库存的采购单', '− Stock-dependent orders blocked')
          }}
        </p>
        <p>
          {{
            inventory
              ? t('✓ 库存菜单可见', '✓ Inventory menu visible')
              : t('− 库存菜单隐藏', '− Inventory menu hidden')
          }}
        </p>
      </div>
    </section>
    <section class="walk">
      <div>
        <small>02 · {{ t('AI 辅助开发', 'Develop with AI') }}</small>
        <h2>{{ t('先审计划，再生成代码', 'Review the plan before writing code') }}</h2>
        <p>
          {{
            t(
              '“帮我开发设备巡检模块，包含设备和检查明细。按组织限制可见范围，需要主管审批。先预览，不要写入。”',
              '“Plan an inspection module with equipment and check lines. Limit visibility by organization and require supervisor approval. Preview only.”',
            )
          }}
        </p>
        <a :href="href('ai-development/inspection')"
          >{{ t('用自己的项目试一次', 'Try it in your project') }} →</a
        >
      </div>
      <div class="sample">
        <small>Skills → {{ t('开发 MCP', 'Dev MCP') }} → Jim CLI</small>
        <code>pnpm jim plan .agents/skills/jim-crud/references/inspection.json</code>
        <p>
          {{
            t(
              '检查主表与明细、页面与接口、权限范围、审批配置和迁移差异。',
              'Review the parent and lines, pages and endpoints, access scope, approval setup and migration diff.',
            )
          }}
        </p>
      </div>
    </section>
    <section class="walk">
      <div>
        <small>03 · {{ t('业务 MCP', 'Business MCP') }}</small>
        <h2>{{ t('让 AI 使用你授权的数据', 'Choose what AI can access') }}</h2>
        <p>
          {{
            t(
              '“帮我统计这个月不同状态的订单数量。” 客户端先发现可访问资源，再按当前组织和字段权限查询。敏感操作仍需确认。',
              '“Count this month’s orders by status.” The client discovers resources, then queries within organization and field permissions. Sensitive actions require confirmation.',
            )
          }}
        </p>
        <a :href="href('mcp/mcp')">{{ t('连接第一个客户端', 'Connect your first client') }} →</a>
      </div>
      <div class="sample">
        <small>{{ t('示例数据 · 当前可见订单', 'Example data · Visible orders') }}</small>
        <div v-for="(v, i) in [126, 43, 12]" :key="v" class="bar">
          <span>{{ (en ? ['Completed', 'Pending', 'Rejected'] : ['已完成', '待审批', '已驳回'])[i] }}</span>
          <span><i :style="{ width: (v / 126) * 100 + '%' }"></i></span>
          <b>{{ v }}</b>
        </div>
      </div>
    </section>
    <section class="included">
      <h2>{{ t('内置功能', 'Included features') }}</h2>
      <div class="topics">
        <article v-for="n in [13,14,15,17,18,19,20,21,22]" :key="n">
          <h3>{{ sections[n-1][en ? 1 : 0] }}</h3>
          <a v-for="item in sections[n-1][2]" :key="item[0]" :href="href(item[0])">{{item[en?2:1]}}</a>
        </article>
      </div>
      <a :href="href('reference/modules')">{{ t('打开完整功能地图','Full feature map') }} →</a>
    </section>
    <section class="gallery">
      <h2>{{ t('系统预览', 'Screenshots') }}</h2>
      <nav>
        <button v-for="(tab, i) in tabs" :key="tab[0]" :aria-pressed="i === preview" @click="preview = i">
          {{ tab[en ? 2 : 1] }}
        </button>
      </nav>
      <a :href="href(tabs[preview][3])"
        ><img
          loading="lazy"
          :src="withBase('/images/guides/' + tabs[preview][0] + '-' + (en ? 'en' : 'zh') + '.png')"
          :alt="tabs[preview][en ? 2 : 1]"
      /></a>
    </section>
    <section class="build">
      <div>
        <h2>{{ t('技术选型', 'Technology') }}</h2>
        <p>{{ t('服务端用 NestJS 和 TypeORM 访问 MySQL，Redis 保存会话并支持队列。前端使用 Vue 3、Element Plus 和 Vite。', 'NestJS and TypeORM access MySQL. Redis supports sessions and queues. The admin uses Vue 3, Element Plus and Vite.') }}</p>
        <a :href="href('guide/stack')">{{ t('环境要求和版本','Prerequisites and versions') }} →</a>
      </div>
      <div>
        <h2>{{ t('源码下载','Source code') }}</h2>
        <p>{{ t('把 server 和 admin 放在同一级目录。按需安装 Skills。','Check out server and admin side by side. Install Skills when needed.') }}</p>
        <nav><a v-for="repo in ['server','admin','skills','doc']" :key="repo" :href="'https://github.com/Jim-NestJS-Admin/'+repo">{{repo}} ↗</a></nav>
      </div>
    </section>
    <section class="build">
      <div>
        <h2>{{ t('快速开始','Quick start') }}</h2>
        <p>{{ t('第一次使用先按本地启动教程登录。熟悉项目后，在 server 目录运行右侧命令预览独立项目。', 'Follow the local setup guide for your first sign-in. Then run the preview in server to plan a separate project.') }}</p>
        <nav><a class="primary" :href="href('guide/start')">{{ t('本地运行','Run locally') }}</a>
          <a :href="href('deployment/docker')">Docker</a><a :href="href('deployment/panel')">1Panel</a></nav>
      </div>
      <div class="terminal">
        <div class="top">
          <span class="dots">● ● ●</span> Jim CLI <span>{{ t('计划预览', 'Plan preview') }}</span>
        </div>
        <div class="screen">
          <code><b>$</b> {{ command || t('请修正项目名称', 'Check the project name') }}</code>
          <ul v-if="command">
            <li>{{ t('基础框架 · 权限 · 表单审批', 'Core · Permissions · Approvals') }}</li>
            <li>{{ t('文件中心', 'Files') }}</li>
            <li v-for="o in options.filter((m) => modules.includes(m[0]))" :key="o[0]">
              {{ o[en ? 2 : 1] }}
            </li>
            <li v-if="implied">CMS ← {{ t('会员依赖', 'Required by members') }}</li>
          </ul>
          <a href="#build">{{ t('选择模块并复制命令', 'Choose modules and copy command') }} ↓</a>
        </div>
      </div>
    </section>
    <section class="cases">
      <h2>{{ t('完整实战教程', 'End-to-end tutorials') }}</h2>
      <nav>
        <a v-for="item in sections.find(s => s[0] === '完整实战教程')?.[2]" :key="item[0]" :href="href(item[0])">{{ item[en ? 2 : 1] }} →</a>
      </nav>
    </section>
  </main>
</template>

<style scoped>
.jim-home {
  max-width: 1184px;
  padding: 0 32px 80px;
  margin: auto;
  line-height: 1.65;
  --accent: var(--vp-c-brand-1);
}
section {
  padding: 54px 0;
  scroll-margin-top: 72px;
}
.build {
  display: grid;
  grid-template-columns: 1.13fr 1fr;
  align-items: center;
  gap: 56px;
}
.hero-preview img {
  width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  box-shadow: 0 20px 45px -20px #3c112c50;
}
.features {
  display: grid;
  grid-template-columns: repeat(auto-fit,minmax(min(100%,280px),1fr));
  gap: 16px 32px;
  margin-top: 28px;
}
.features a {
  border-top: 1px solid var(--vp-c-divider);
  padding: 16px 0 0;
}
.features h3 { font-size: 18px; }
.features a:hover h3, .included > a { color: var(--accent); }
.features p { margin: 6px 0 16px; font-size: 15px; }
.overview { padding-bottom: 0; }
.intro {
  padding: 56px 0 42px;
  text-align: center;
}
.intro nav, .eyebrow { justify-content: center; }
.intro em { display: inline-block; }
.hero-preview { display: block; max-width: 1000px; margin: 0 auto; }
.hero-preview img { height: auto; }
.eyebrow,
.top,
nav,
.opts,
.stack {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}
.eyebrow {
  font-size: 19px;
  font-weight: 650;
  gap: 12px;
}
.eyebrow img {
  width: 34px;
  height: 34px;
}
h1 {
  font-size: clamp(27px, 3.15vw, 45px);
  line-height: 1.17;
  letter-spacing: -0.045em;
  font-weight: 780;
  margin: 23px 0;
}
em,
.plan a,
small {
  color: var(--accent);
  font-style: normal;
}
p {
  color: var(--vp-c-text-2);
  margin: 12px 0 22px;
}
.intro p {
  font-size: 17px;
  max-width: 40em;
  margin: 0 auto 24px;
}
nav a,
button {
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.primary,
.plan button {
  background: var(--vp-c-brand-2);
  color: white;
  padding: 10px 18px;
  border-radius: 9px;
}
nav a:hover,
.topics a:hover {
  color: var(--accent);
}
.primary:hover,
.plan button:hover {
  background: #af073f;
  color: white;
}
.terminal {
  background: #191923;
  color: #f9f9fb;
  box-shadow: 0 24px 50px -24px #39061970;
  border-radius: 18px;
  overflow: hidden;
  font-size: 14px;
}
.top {
  border-bottom: 1px solid #ffffff1b;
  padding: 13px 22px;
  color: #dad8e0;
  font-size: 12px;
}
.top span:last-child {
  margin-left: auto;
}
.dots,
b {
  color: #ff7799;
}
.screen {
  padding: 28px;
  min-height: 308px;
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
.stack {
  justify-content: center;
  gap: 8px 24px;
  font-size: 15px;
  font-weight: 640;
  color: var(--vp-c-text-2);
  padding: 28px 0;
}
h2 {
  font-size: clamp(24px, 2.4vw, 34px);
  line-height: 1.3;
  font-weight: 710;
  letter-spacing: -0.025em;
}
h3 {
  font-size: 18px;
  font-weight: 650;
  margin: 9px 0;
}
.plan {
  background: var(--vp-c-bg-soft);
  padding: 26px;
  border-radius: 14px;
  font-size: 14px;
}
.plan button {
  margin-top: 14px;
  padding: 6px 12px;
}
button:disabled {
  opacity: 0.5;
  cursor: default;
}
input:not([type]) {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 6px 10px;
  width: 56%;
  margin-left: 10px;
}
input:focus-visible {
  outline: 2px solid var(--accent);
}
.opts {
  margin-top: 16px;
  accent-color: var(--accent);
}
.opts label {
  display: flex;
  gap: 7px;
  align-items: center;
}
.topics {
  display: grid;
  gap: 32px;
}
.walk {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 54px;
  align-items: center;
  border-top: 1px solid var(--vp-c-divider);
}
.walk h2 {
  margin-top: 12px;
}
.walk a {
  display: inline-block;
  color: var(--accent);
  font-weight: 600;
}
.walk button {
  margin-right: 18px;
  margin-bottom: 8px;
}
.sample {
  padding: 26px;
  background: var(--vp-c-bg-soft);
  border-radius: 16px;
  font-size: 15px;
}
.sample p {
  margin: 9px 0 0;
}
.sample code {
  margin-top: 18px;
}
.flow,
.bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 20px 0;
}
.flow span {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  padding: 6px 10px;
  font-size: 14px;
}
.flow i {
  flex: 1;
  border-top: 2px dotted var(--vp-c-brand-1);
}
.off {
  opacity: 0.73;
}
.flow .off {
  text-decoration: line-through;
}
.bar span:first-child {
  width: 6em;
}
.bar span:nth-child(2) {
  flex: 1;
}
.bar i {
  display: block;
  background: var(--vp-c-brand-1);
  height: 13px;
  border-radius: 0 6px 6px 0;
}
.bar b {
  color: var(--vp-c-text-1);
  width: 2.5em;
  text-align: right;
}
@media (max-width: 760px) {
  .walk {
    grid-template-columns: 100%;
    gap: 14px;
  }
  .sample {
    padding: 16px;
  }
  .flow {
    gap: 6px;
    flex-wrap: wrap;
  }
  .flow span {
    padding: 5px;
  }
}
.topics article {
  border-top: 1px solid var(--vp-c-divider);
  padding-top: 18px;
}
.gallery {
  text-align: center;
  padding-top: 10px;
}
.gallery nav {
  justify-content: center;
  margin: 20px 0;
}
.gallery button {
  padding: 6px 10px;
  border-radius: 8px;
}
.gallery button[aria-pressed='true'] {
  background: var(--vp-c-brand-soft);
  color: var(--accent);
}
.gallery img {
  width: 100%;
  max-height: 670px;
  object-fit: contain;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}
.topics {
  grid-template-columns: repeat(4, 1fr);
  margin-top: 26px;
}
.topics a {
  display: block;
  font-size: 14px;
  color: var(--vp-c-text-2);
  margin: 6px 0;
}
.cases {
  background: var(--vp-c-bg-soft);
  padding: 30px;
  border-radius: 16px;
}
.cases nav {
  margin-top: 18px;
}
@media (max-width: 960px) {
  .build,
  .topics {
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }
}
@media (max-width: 760px) {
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
  .stack {
    justify-content: center;
    font-size: 14px;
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
    gap: 6px;
  }
  .top {
    padding: 10px 14px;
  }
  .intro p {
    font-size: 16px;
  }
  .topics h3 {
    font-size: 16px;
  }
}
</style>
