import { readdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
function list(dir){
  return readdirSync(dir,{recursive:true}).filter(f=>f.endsWith('.md')&&!f.startsWith('en/')&&!f.startsWith('en\\')&&!f.startsWith('.vitepress')).sort()
}
const pages=list('site')
assert.deepEqual(pages,list('site/en'),'请同步中英文页面')
for(const f of pages){
  const zh=readFileSync('site/'+f,'utf8'), en=readFileSync('site/en/'+f,'utf8')
  assert.ok(zh.trim() && en.trim() && zh!==en, f)
}
console.log('中英文页面各 '+pages.length+' 篇')
