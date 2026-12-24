import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { relative, dirname } from 'node:path/posix'
import assert from 'node:assert/strict'
import { pages as manual, legacy } from '../site/.vitepress/data/manual.mjs'
import { approvalLookup } from '../site/.vitepress/data/measurements.mjs'

// 逐页检查渲染后的链接，覆盖首页卡片、侧栏和接口分组锚点。
const pages = new Map()
const routes = ['index', ...manual.map(([route])=>route)]
// GitHub Pages 不提供服务端重写。旧地址保留搜索参数和页内锚点。
for (const prefix of ['', 'en/']) {
  const aliases = {
    ...legacy,
    ai: 'ai-development/intro',
    'integration/ai': 'ai-development/intro',
    'modules/hot-swap': 'modules/plugins',
    'modules/hot-swap-code': 'modules/plugin-development',
    'modules/packages': 'modules/plugins',
    packages: 'modules/plugins',
  }
  for (const [id,route] of Object.entries(aliases)) {
    const dest='./'+relative(dirname(id), route)+'.html'
    assert.ok(existsSync('site/.vitepress/dist/'+prefix+route+'.html'), '迁移目标不存在 '+dest)
    writeFileSync('site/.vitepress/dist/'+prefix+id+'.html',
      '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Jim NestJS Admin</title>'+
      '<script>location.replace('+JSON.stringify(dest)+'+location.search+location.hash)</script><a href="'+dest+'">Jim NestJS Admin</a>')
  }
}
for (const prefix of ['', 'en/']) {
  for (const route of routes) {
    const path = prefix + route + '.html'
    pages.set('/doc/' + path, readFileSync('site/.vitepress/dist/' + path, 'utf8'))
  }
}

// 首屏数字必须能在两个语言版本的测量表里找到同版本、同单位的完整记录。
for (const prefix of ['', 'en/']) {
  const home = pages.get('/doc/' + prefix + 'index.html')
  const report = pages.get('/doc/' + prefix + 'ai-development/usage.html')
  const rows = [...report.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)]
    .map(([, row]) => row.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '))
  for (const sample of Object.values(approvalLookup)) {
    const { version, full, topic } = sample
    const numbers = [full, topic, full - topic].map(n => n.toLocaleString('en-US'))
    assert.ok(rows.some(row => row.includes([version, ...numbers].join(' '))), '实测表缺少完整记录 ' + version)
    if (sample === approvalLookup[prefix ? 'en' : 'zh']) {
      for (const value of [version, ...numbers]) assert.ok(home.includes(value), '首页实测值缺失 ' + value)
    }
  }
}

for (const locale of ['zh', 'en']) {
  for (const stage of ['before', 'after']) {
    const file = 'site/.vitepress/dist/images/guides/plugin-' + stage + '-' + locale + '.png'
    assert.ok(existsSync(file), '缺少插件实测截图 ' + file)
  }
}
let count = 0
for (const [path, html] of pages) {
  const base = new URL(path, 'https://preview.invalid')
  for (const [, src] of html.matchAll(/<img\s[^>]*?\bsrc="([^"]*)"/g)) {
    const url = new URL(src, base)
    if (url.origin !== base.origin) continue
    assert.ok(url.pathname.startsWith('/doc/') && existsSync('site/.vitepress/dist/' + decodeURIComponent(url.pathname.slice(5))), path + ' 图片失效 ' + src)
  }
  for (const [, href] of html.matchAll(/<a\s[^>]*?\bhref="([^"]*)"/g)) {
    const url = new URL(href, base)
    if (url.origin !== base.origin) continue
    if (/^\/doc\/images\/guides\/[a-z0-9-]+-(zh|en)\.(?:png|jpg)$/.test(url.pathname)) {
      assert.ok(existsSync('site/.vitepress/dist/' + url.pathname.slice(5)), path + ' 截图链接失效 ' + href)
      count++
      continue
    }
    const target = pages.get(url.pathname.replace(/\/$/, '/index.html'))
    assert.ok(target, path + ' 链接失效 ' + href)
    if (url.hash) {
      const id = decodeURIComponent(url.hash.slice(1))
      assert.ok(target.includes('id="' + id + '"'), path + ' 锚点失效 ' + href)
    }
    count++
  }
}
console.log('已检查 ' + pages.size + ' 个页面，' + count + ' 处站内链接')
