import './views.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { groups } from '../site/.vitepress/groups.mjs'
import { rewriteLinks } from '../site/.vitepress/data/manual.mjs'

const guides = groups.flatMap(group => group[2]).filter(page => page[3])
const resources = guides.flatMap(([slug,,, prefixes]) => prefixes.split(' ').map(prefix => [slug, '/' + prefix]))
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
const code = value => '`' + value + '`'

// 仅提取公开契约的路径、操作名和权限码。禁止把示例值或环境配置复制到站点。
function snapshot() {
  const result = []
  for (const name of ['admin', 'member']) {
    const api = JSON.parse(read('../server/openapi/' + name + '.json'))
    for (const [path, methods] of Object.entries(api.paths)) {
      for (const [method, op] of Object.entries(methods)) {
        if (!['post','get','patch','put','delete'].includes(method)) continue
        result.push([method.toUpperCase(), path, op.operationId, op['x-permission']?.code ?? ''])
      }
    }
  }
  return result
}
const update = process.argv.includes('--sync')
const current = update || process.argv.includes('--verify') ? snapshot() : null
const source = 'scripts/endpoints.json'
const entries = update ? current : JSON.parse(read(source))
const seen = new Set()
const tables = new Map(guides.map(([slug]) => [slug, []]))
for (const [verb, path, operation, perm] of entries) {
  assert.match(verb, /^(GET|POST|PUT|PATCH|DELETE)$/)
  assert.match(path, /^(?:\/(?:[\w.-]+|\{[A-Za-z]\w*\}))+$/)
  assert.match(operation, /^[\w.-]+$/)
  assert.match(perm, /^[\w:.-]*$/)
  const key = verb + ' ' + path
  assert.ok(!seen.has(key), '重复接口 ' + key)
  seen.add(key)
  const matches = resources.filter(([, prefix]) => path === prefix || path.startsWith(prefix + '/'))
  assert.equal(matches.length, 1, '请为接口指定唯一的模块指南 ' + path)
  tables.get(matches[0][0]).push('| ' + code(key) + ' | ' + code(operation) + ' | ' + (perm ? code(perm) : '—') + ' |')
}
if (current && !update) assert.deepEqual(entries, current, '接口有变更，请运行 npm run sync:api')
if (update) writeFileSync(source, '[\n' + entries.map(row=>'  '+JSON.stringify(row)).join(',\n') + '\n]\n')
for (const en of [false,true]) {
  const lines = [
    en ? '# API reference' : '# 接口速查', '',
    en ? 'Search this page for a path or operation ID. A dash means the contract lists no permission code. Authentication or other checks can still apply. See [API synchronization](./contracts) for request and response types.' : '按路径或操作名查找接口。权限码一栏的横线表示契约未声明动作码，调用时仍可能需要登录或通过其他校验。请求与响应类型见[同步接口](./contracts)。',
    '', en ? 'This index covers the admin and member OpenAPI snapshots. For public site delivery, see [Nuxt](./cms).' : '本页收录管理端和会员端 OpenAPI 快照。公开站点的分发接口见 [Nuxt 接入](./cms)。', ''
  ]
  for (const [slug, zh, english] of guides) {
    const rows = tables.get(slug)
    assert.ok(rows.length, '指南缺少接口 ' + slug)
    lines.push('## ' + (en ? english : zh) + ' {#' + slug + '}', '',
      (en ? '[Read the guide]' : '[查看操作指南]') + '(./' + slug + ') · ' + rows.length + (en ? ' operations' : ' 个接口'), '',
      en ? '| Request | Operation ID | Permission |' : '| 请求 | 操作名 | 权限码 |', '| --- | --- | --- |', ...rows, '')
  }
  const file = en ? 'site/en/reference/api.md' : 'site/reference/api.md'
  if (update) writeFileSync(file, rewriteLinks(lines.join('\n')))
  else assert.equal(read(file) === rewriteLinks(lines.join('\n')), true, file + ' 与快照不一致，请运行 npm run sync:api')
}
console.log('已核对 ' + tables.size + ' 组接口，共 ' + seen.size + ' 个操作')
