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
</script>

<template>
  <main class="jim-home">
    <section class="intro">
      <div>
        <div class="eyebrow"><img :src="withBase('/jim-logo.svg')" alt="" />Jim NestJS Admin</div>
        <h1>
          {{ t('按需组装业务，', 'Choose your modules.') }}<br /><em>{{
            t('用 AI 加速开发', 'Build faster with AI.')
          }}</em>
        </h1>
        <p>
          {{
            t(
              '基于 NestJS 和 Vue 3 的 TypeScript 全栈快速开发平台。用 CLI 创建独立项目，按需组合业务模块，复用租户、权限与审批，让 AI 在授权范围内协助办理业务。',
              'A full-stack TypeScript platform for NestJS and Vue 3. Start a standalone project with the CLI, reuse tenancy, permissions and approvals, and give AI scoped access to business tasks.',
            )
          }}
        </p>
        <nav>
          <a class="primary" :href="href('guide/start')">{{ t('快速开始', 'Quick start') }} →</a>
          <a :href="href('ai-development/intro')">{{ t('AI 开发', 'AI guide') }}</a>
          <a :href="href('system/settings') + '#dictionary'">{{ t('在线体验', 'Try a demo') }}</a>
          <a href="https://github.com/Jim-NestJS-Admin">GitHub ↗</a>
        </nav>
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
    <div class="stack">
      <span
        v-for="tech in ['NestJS', 'Vue 3', 'TypeScript', 'MySQL', 'Redis', 'Element Plus']"
        :key="tech"
        >{{ tech }}</span
      >
    </div>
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
    <section class="gallery">
      <h2>{{ t('从设计到使用', 'From design to daily work') }}</h2>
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
    <section class="directory">
      <h2>{{ t('开发手册', 'Explore the handbook') }}</h2>
      <div class="topics">
        <article v-for="group in sections" :key="group[0]">
          <h3>{{ group[en ? 1 : 0] }}</h3>
          <a v-for="page in group[2]" :key="page[0]" :href="href(page[0])">{{ page[en ? 2 : 1] }}</a>
        </article>
      </div>
    </section>
    <section class="cases">
      <h2>{{ t('跟着案例做一个项目', 'Build a complete project') }}</h2>
      <nav>
        <a v-for="item in sections[10][2]" :key="item[0]" :href="href(item[0])">{{ item[en ? 2 : 1] }} →</a>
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
.intro,
.build {
  display: grid;
  grid-template-columns: 1.13fr 1fr;
  align-items: center;
  gap: 56px;
}
.intro {
  padding: 80px 0 66px;
}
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
  font-size: clamp(35px, 4.25vw, 60px);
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
  max-width: 34em;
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
  justify-content: space-between;
  font-size: 17px;
  font-weight: 640;
  color: var(--vp-c-text-2);
  padding: 20px 0;
  border-block: 1px solid var(--vp-c-divider);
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
  .intro,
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
  .intro,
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
