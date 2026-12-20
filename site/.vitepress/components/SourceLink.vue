<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { sourcePath } from '../data/sources.mjs'

const { page, lang } = useData()
const source = computed(() => {
  const route = page.value.relativePath.replace(/^en\//, '').replace(/\.md$/, '')
  const path = sourcePath(route)
  if (!path) return
  const [repo, ...parts] = path.split('/')
  const kind = parts.at(-1).includes('.') ? 'blob' : 'tree'
  return { path, href: `https://github.com/Jim-NestJS-Admin/${repo}/${kind}/main/${parts.join('/')}` }
})
</script>

<template>
  <p v-if="source" class="source-link">
    {{ lang.startsWith('en') ? 'Source' : '对应源码' }}
    <a :href="source.href" target="_blank" rel="noopener noreferrer">{{ source.path }} ↗</a>
  </p>
</template>

<style scoped>
.source-link { margin: 24px 0; font-size: 14px; color: var(--vp-c-text-2); }
.source-link a { color: var(--vp-c-brand-1); overflow-wrap: anywhere; }
.source-link a:hover { text-decoration: underline; }
</style>
