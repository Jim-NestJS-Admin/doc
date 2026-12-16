<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{ example: 'dictionary' | 'number' }>()
const { lang } = useData()
const t = (zh: string, en: string) => lang.value.startsWith('zh') ? zh : en
const original = t('自提', 'Pickup')
const label = ref(original)
const enabled = ref(true)
const prefix = ref('PO-')
const width = ref(4)
const date = ref(true)
const number = computed(() => prefix.value + (date.value ? '20261216' : '') + '1'.padStart(width.value, '0'))
function reset() {
  label.value = original
  enabled.value = date.value = true
  prefix.value = 'PO-'
  width.value = 4
}
</script>

<template>
  <section class="practice" :aria-label="t('文档练习', 'Practice')">
    <header>
      <strong>{{ t('动手试试', 'Try it') }}</strong>
      <button type="button" @click="reset">{{ t('重置示例', 'Reset example') }}</button>
    </header>
    <div class="panels">
      <template v-if="props.example === 'dictionary'">
        <div class="controls">
          <label>{{ t('显示名称', 'Display name') }}
            <input v-model="label" maxlength="24" type="text" />
          </label>
          <label class="tick"><input v-model="enabled" type="checkbox" />{{ t('启用', 'Enabled') }}</label>
        </div>
        <div class="result" aria-live="polite">
          <strong>{{ t('配送方式 · 可选项', 'Delivery options') }}</strong>
          <div class="tags">
            <span>{{ t('快递', 'Courier') }}</span>
            <span v-if="enabled && label.trim()">{{ label.trim() }}</span>
          </div>
          <small>{{ label.trim() ? t('字典值保持为 pickup', 'Stored value stays pickup') : t('请填写显示名称', 'Enter a display name') }}</small>
        </div>
      </template>
      <template v-else>
        <div class="controls">
          <label>{{ t('固定文本', 'Prefix') }}
            <input v-model="prefix" maxlength="16" type="text" />
          </label>
          <label>{{ t('流水位宽', 'Sequence width') }}
            <select v-model.number="width"><option v-for="n in [3,4,6]" :key="n" :value="n">{{ n }}</option></select>
          </label>
          <label class="tick"><input v-model="date" type="checkbox" />{{ t('包含日期', 'Include date') }}</label>
        </div>
        <div class="result" aria-live="polite">
          <strong>{{ t('第一个编号', 'First number') }}</strong>
          <code v-if="/^[a-zA-Z0-9_-]{1,16}$/.test(prefix)">{{ number }}</code>
          <small v-else>{{ t('请输入字母、数字、下划线或短横线', 'Use letters, digits, underscores or hyphens') }}</small>
          <small>{{ date ? t('示例日期 2026 年 12 月 16 日', 'Sample date 16 Dec 2026') : t('去掉日期后，重置周期选「不重置」', 'Without a date, select Never for reset') }}</small>
        </div>
      </template>
    </div>
    <footer>{{ t('仅供练习，改动不会写入后台。', 'Practice only. Changes stay on this page.') }}</footer>
  </section>
</template>

<style scoped>
.practice {
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  font-size: 14px;
  margin: 20px 0;
  overflow: hidden;
}
header, footer { display: flex; padding: 12px 18px; align-items: center; justify-content: space-between; }
button { color: var(--vp-c-brand-1); font-weight: 500; }
.panels { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); border-block: 1px solid var(--vp-c-divider); }
.controls, .result { display: grid; gap: 12px; padding: 18px; align-content: center; min-width: 0; }
.result { background: var(--vp-c-bg-soft); }
label { display: grid; gap: 4px; font-weight: 500; }
input[type="text"], select {
  font: inherit;
  min-width: 0;
  width: 100%;
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  border-radius: 6px;
  padding: 5px 10px;
}
select { appearance: auto; }
.tick, .tags { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
input[type="checkbox"] { accent-color: var(--vp-c-brand-1); width: 16px; height: 16px; }
span, code { padding: 3px 9px; border-radius: 5px; max-width: 100%; width: fit-content; overflow-wrap: anywhere; background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
.tags span:first-child { background: var(--vp-c-default-soft); color: var(--vp-c-text-1); }
small, footer { color: var(--vp-c-text-2); font-size: 13px; }
.practice :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
</style>
