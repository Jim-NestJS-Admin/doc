import './reference.mjs'
import { groups } from '../site/.vitepress/groups.mjs'
import { readdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
function list(dir){
  return readdirSync(dir,{recursive:true}).filter(f=>f.endsWith('.md')&&!f.startsWith('en/')&&!f.startsWith('en\\')&&!f.startsWith('.vitepress')).sort()
}
const pages=list('site')
const routes = groups.flatMap(group => group[2].map(page => page[0]))
assert.deepEqual(pages, ['index','modules',...routes].map(name=>name+'.md').sort(), '导航与页面不匹配')
for (const dir of ['site/', 'site/en/']) {
  const map = readFileSync(dir+'modules.md','utf8')
  for (const route of routes) assert.ok(map.includes('(./'+route+')'), '功能地图缺失 '+route)
}
assert.deepEqual(pages,list('site/en'),'请同步中英文页面')
for(const f of pages){
  const zh=readFileSync('site/'+f,'utf8'), en=readFileSync('site/en/'+f,'utf8')
  assert.ok(zh.trim() && en.trim() && zh!==en, f)
}
console.log('中英文页面各 '+pages.length+' 篇')
