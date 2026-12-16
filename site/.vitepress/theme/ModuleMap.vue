<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

import { data } from './map.data'

const { lang } = useData()
const t = (zh: string, en: string) => lang.value.startsWith('zh') ? zh : en
const selected = ref(0)
const maps = computed(() => lang.value.startsWith('zh') ? data.zh : data.en)
</script>

<template>
  <div class="journeys">
    <div class="choices" role="group" :aria-label="t('选择任务类型', 'Choose a task group')">
      <button v-for="(map, i) in maps" :key="map.title" type="button"
        :aria-pressed="selected === i" @click="selected = i">{{ map.title }}</button>
    </div>
    <nav v-for="(map, i) in maps" v-show="selected === i" :key="map.title" :aria-label="map.title">
      <div class="diagram" v-html="map.svg" />
      <div class="compact">
        <a :href="map.root.href">{{ map.root.title }}</a>
        <section v-for="path in map.paths" :key="path.title">
          <strong>{{ path.title }}</strong>
          <ol>
            <li v-for="item in path.steps" :key="item.href">
              <a :href="item.href">{{ item.title }} <span aria-hidden="true">↗</span></a>
            </li>
          </ol>
        </section>
      </div>
    </nav>
  </div>
</template>

<style scoped>
.journeys {
  margin: 24px 0;
  container-type: inline-size;
  text-align: center;
}
.choices {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  padding: 4px;
  background: var(--vp-c-bg-soft);
  border-radius: 10px;
}
.choices button {
  padding: 9px 6px;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  border-radius: 7px;
}
.choices button:hover, .choices button[aria-pressed="true"] { color: var(--vp-c-brand-1); }
.choices button[aria-pressed="true"] { background: var(--vp-c-bg); box-shadow: var(--vp-shadow-1); }
.diagram {
  --_text: var(--vp-c-text-1);
  --_line: var(--vp-c-text-3);
  --_arrow: var(--vp-c-text-3);
  --_node-fill: var(--vp-c-bg);
  --_node-stroke: var(--vp-c-border);
  margin-top: 16px;
}
.diagram :deep(svg) { margin: auto; width: 100%; max-width: 600px; height: auto; }
.diagram :deep([data-id="root"] rect) { fill: var(--vp-c-brand-3); stroke: none; }
.diagram :deep([data-id="root"] text) { fill: white; }
.diagram :deep([data-id^="lane"] rect) { fill: var(--vp-c-bg-soft); stroke: none; }
.diagram :deep([data-id^="lane"] text) { font-weight: 650; }
.diagram :deep(a) { text-decoration: none; }
.diagram :deep(a:is(:hover,:focus-visible) rect) {
  fill: var(--vp-c-brand-soft);
  stroke: var(--vp-c-brand-1);
  stroke-width: 1.5;
}
.diagram :deep(a:is(:hover,:focus-visible) text) { fill: var(--vp-c-brand-1); }
.compact { display: none; text-align: left; }
.compact a { display: block; padding: 8px 0; }
.compact section { margin-top: 14px; }
.compact ol { border-left: 2px solid var(--vp-c-divider); margin: 6px 0; padding-left: 32px; }
.compact li { margin: 0; }
@container (max-width: 520px) {
  .choices { grid-template-columns: 1fr 1fr; }
  .compact { display: block; padding-top: 12px; }
  .diagram { display: none; }
}
</style>
