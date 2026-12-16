import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { groups } from '../site/.vitepress/groups.mjs'

// 逐页检查渲染后的链接，覆盖首页卡片、侧栏和接口分组锚点。
const pages = new Map()
const routes = ['index', 'modules', ...groups.flatMap(group => group[2].map(page => page[0]))]
for (const prefix of ['', 'en/']) {
  for (const route of routes) {
    const path = prefix + route + '.html'
    pages.set('/doc/' + path, readFileSync('site/.vitepress/dist/' + path, 'utf8'))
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
    if (/^\/doc\/images\/guides\/[a-z-]+-(zh|en)\.png$/.test(url.pathname)) {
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
