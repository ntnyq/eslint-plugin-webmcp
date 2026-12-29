<script setup lang="ts">
import type { RuleInfo } from '../rules'
import { useRuleInfo } from './useRuleInfo'

const info = useRuleInfo()
const PRESETS = { recommended: 'Recommended', strict: 'Strict' } as const
const SEVERITIES = {
  error: { icon: 'i-lucide-circle-x', color: 'text-[var(--vp-c-danger-1)]' },
  warn: {
    icon: 'i-lucide-triangle-alert',
    color: 'text-[var(--vp-c-warning-1)]',
  },
  off: { icon: 'i-lucide-circle-minus', color: 'text-[var(--vp-c-text-2)]' },
} satisfies Record<RuleInfo['recommended'], { icon: string; color: string }>
</script>

<template>
  <div
    v-if="info"
    class="mb-6 mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm leading-6 text-[var(--vp-c-text-2)]"
  >
    <span
      v-for="(label, key) in PRESETS"
      :key="key"
      class="inline-flex items-center gap-2"
    >
      {{ label }}
      <span
        class="inline-flex items-center gap-1 font-semibold"
        :class="SEVERITIES[info[key]].color"
      >
        <span
          :class="SEVERITIES[info[key]].icon"
          aria-hidden="true"
        />
        {{ info[key] }}
      </span>
    </span>
    <span class="inline-flex items-center gap-1.5">
      <span
        :class="info.fixable ? 'i-lucide-wand-sparkles' : 'i-lucide-wrench'"
        aria-hidden="true"
      />
      {{ info.fixable ? 'Automatic fix available' : 'No automatic fix' }}
    </span>
  </div>
</template>
