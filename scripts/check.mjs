import './reference.mjs'
import { groups } from '../site/.vitepress/groups.mjs'
import { pages as manual, legacy, sections } from '../site/.vitepress/data/manual.mjs'
import { readdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { sourcePath } from '../site/.vitepress/data/sources.mjs'

// 项目只允许 main 的推送或手动执行上传并部署，任意目标分支的 PR 均应构建。
const workflow = readFileSync('.github/workflows/pages.yml', 'utf8').replaceAll('\r\n', '\n')
const gate = "github.ref == 'refs/heads/main' && (github.event_name == 'push' || github.event_name == 'workflow_dispatch')"
assert.match(workflow, /^on:\n  workflow_dispatch:\n  push:\n    branches: \[main\]\n  pull_request:\npermissions:/m)
const lines = workflow.split('\n')
const upload = lines.findIndex(line => line.includes('uses: actions/upload-pages-artifact@'))
const deploy = lines.indexOf('  deploy:')
assert.ok(upload > 0 && deploy > upload)
assert.equal(lines[upload + 1].trim(), 'if: ' + gate)
assert.equal(lines[deploy + 1].trim(), 'needs: build')
assert.equal(lines[deploy + 2].trim(), 'if: ' + gate)
assert.equal(lines.filter(line => line.trimStart().startsWith('if:')).length, 2)

function list(dir){
  return readdirSync(dir,{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>f.endsWith('.md')&&!f.startsWith('en/')&&!f.startsWith('.vitepress')).sort()
}
const pages=list('site')
const routes = manual.map(([route])=>route)
assert.deepEqual(sections.map(s => s[0]), ["介绍","快速了解","环境部署","项目介绍","快速开发","后端手册","前端手册","组件文档","代码生成","Jim CLI 手册","插件系统与业务模块","AI 开发手册","权限与多租户","表单设计","审批流程","业务编排","内容管理 CMS","会员与多端开发","开放平台","系统功能与插件集成","项目部署","完整实战教程","其他"], '双语手册须按开发顺序保留 23 章')
assert.equal(new Set(routes).size,routes.length)
for (const route of routes) {
  assert.match(sourcePath(route) ?? '', /^(admin|server|skills|doc)\//, '缺少源码入口 '+route)
}
assert.deepEqual(pages, ['index',...routes].map(name=>name+'.md').sort(), '导航与页面不匹配')
assert.deepEqual(Object.keys(legacy).sort(), ['modules',...groups.flatMap(g=>g[2].map(p=>p[0]))].sort())
for (const dir of ['site/', 'site/en/']) {
  const map = readFileSync(dir+'reference/modules.md','utf8')
  for (const route of Object.values(legacy)) if(route!==legacy.modules) assert.ok(map.includes('(../'+route+')'), '功能地图缺失 '+route)
}
assert.deepEqual(pages,list('site/en'),'请同步中英文页面')
for(const f of pages){
  const zh=readFileSync('site/'+f,'utf8'), en=readFileSync('site/en/'+f,'utf8')
  assert.ok(zh.trim() && en.trim() && zh!==en, f)
  // 同一步骤使用各自语言的界面。文件存在性由构建后的链接检查负责。
  function screenshots(source, language) {
    return Array.from(source.matchAll(/!\[[^\]]+\]\(\/images\/guides\/(.+?)-(zh|en)\.png\)/g), ([, name, locale]) => {
      assert.equal(locale, language, f + ' 截图语言错误 ' + name)
      return name
    })
  }
  const images = screenshots(zh, 'zh')
  assert.deepEqual(images, screenshots(en, 'en'), f + ' 中英文操作图不一致')
  if (images.length) {
    for (const source of [zh, en]) assert.match(source, /^```(?:ts|json|bash|vue)\b/m, f + ' 缺少代码示例')
  }
}
console.log('中英文页面各 '+pages.length+' 篇')
