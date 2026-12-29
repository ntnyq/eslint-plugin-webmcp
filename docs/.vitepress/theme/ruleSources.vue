<script setup lang="ts">
import { computed } from 'vue'
import { useRuleInfo } from './useRuleInfo'

const info = useRuleInfo()
const SOURCES = [
  { key: 'source', label: 'Rule Source', icon: 'i-lucide-file-code-2' },
  { key: 'test', label: 'Test Source', icon: 'i-lucide-flask-conical' },
] as const

const links = computed(() => {
  const rule = info.value
  if (!rule) {
    return []
  }

  return SOURCES.map(({ key, label, icon }) => {
    const url = rule[key]
    const path = url.split('/').slice(-3)
    const filename = path.pop()

    return { url, label, icon, directory: path.join('/'), filename }
  })
})
</script>

<template>
  <div
    v-if="links.length"
    class="my-4 divide-y divide-solid divide-[var(--vp-c-divider)] rounded-lg border border-solid border-[var(--vp-c-divider)]"
  >
    <a
      v-for="{ url, label, icon, directory, filename } in links"
      :key="url"
      :href="url"
      class="group grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-3.5 text-sm !text-[var(--vp-c-text-1)] !no-underline first:rounded-t-lg last:rounded-b-lg hover:bg-[var(--vp-c-bg-soft)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--vp-c-brand-1)] sm:grid-cols-[auto_7rem_1fr_auto]"
      target="_blank"
      rel="noopener noreferrer"
    >
      <span
        :class="icon"
        class="text-base text-[var(--vp-c-brand-1)]"
        aria-hidden="true"
      />
      <span class="font-semibold group-hover:text-[var(--vp-c-brand-1)]">{{
        label
      }}</span>
      <span
        class="col-span-2 col-start-2 row-start-2 break-all font-mono text-xs leading-5 text-[var(--vp-c-text-2)] sm:col-auto sm:row-auto"
        ><span class="hidden sm:inline">{{ directory }}/</span
        >{{ filename }}</span
      >
      <span
        class="i-lucide-arrow-up-right text-[var(--vp-c-text-2)] group-hover:text-[var(--vp-c-brand-1)]"
        aria-hidden="true"
      />
    </a>
  </div>
</template>
