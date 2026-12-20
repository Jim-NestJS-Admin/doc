<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const t = (zh: string, en: string) => lang.value.startsWith('en') ? en : zh
const keyword = ref('')
const enabled = ref('all')
const selected = ref('')
const rows = [
  { deviceNo: 'DEV-002', zh: '二号投影仪', en: 'Projector 2', enabled: true },
  { deviceNo: 'DEV-003', zh: '展厅投影仪', en: 'Hall projector', enabled: false },
]
const query = computed(() => ({
  page: 1,
  size: 20,
  ...(keyword.value.trim() && { keyword: keyword.value.trim() }),
  ...(enabled.value !== 'all' && { eq: { enabled: enabled.value === 'on' } }),
}))
const visible = computed(() => rows.filter(row => {
  const term = (query.value.keyword || '').toLowerCase()
  const name = row.deviceNo + ' ' + t(row.zh, row.en)
  return name.toLowerCase().includes(term) &&
    (!query.value.eq || row.enabled === query.value.eq.enabled)
}))
</script>

<template>
  <div class="device-example">
    <div class="filters">
      <input v-model="keyword" :aria-label="t('搜索设备','Find a device')"
        :placeholder="t('编号或名称','Number or name')" @input="selected = ''" />
      <select v-model="enabled" :aria-label="t('启用状态','Enabled filter')" @change="selected = ''">
        <option value="all">{{ t('全部状态','All states') }}</option>
        <option value="on">{{ t('启用','Enabled') }}</option>
        <option value="off">{{ t('停用','Disabled') }}</option>
      </select>
      <button type="button" @click="keyword = ''; enabled = 'all'; selected = ''">{{ t('重置','Reset') }}</button>
    </div>
    <table>
      <thead><tr><th>{{ t('编号','Number') }}</th><th>{{ t('名称','Name') }}</th><th>{{ t('启用','Enabled') }}</th></tr></thead>
      <tbody>
        <tr v-for="row of visible" :key="row.deviceNo">
          <td><button type="button" :aria-pressed="selected === row.deviceNo" @click="selected = row.deviceNo">{{ row.deviceNo }}</button></td>
          <td>{{ t(row.zh, row.en) }}</td>
          <td>{{ row.enabled ? t('是','Yes') : t('否','No') }}</td>
        </tr>
      </tbody>
    </table>
    <div role="status">
      {{ t('匹配记录','Matches') }} {{ visible.length }}
      <span v-if="selected"> · {{ t('当前选择','Selected') }} {{ selected }}</span>
    </div>
    <p>{{ t('对应分页请求','Page request') }}</p>
    <code>{{ JSON.stringify(query) }}</code>
  </div>
</template>

<style scoped>
.device-example { border: 1px solid var(--vp-c-divider); border-radius: 12px; padding: 18px; }
.filters { display: flex; flex-wrap: wrap; gap: 10px; }
input, select { font: inherit; padding: 5px 9px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); }
select { appearance: auto; }
input { flex: 1; min-width: 0; }
button { font-weight: 600; color: var(--vp-c-brand-1); text-decoration: underline; }
code { overflow-wrap: anywhere; }
.device-example table { display: table; width: 100%; font-size: 14px; }
.device-example p { margin-bottom: 6px; font-size: 14px; color: var(--vp-c-text-2); }
@media (max-width: 520px) {
  input { flex-basis: 100%; }
  .device-example { padding: 12px; }
  .device-example :is(td, th) { padding: 6px; }
}
</style>
