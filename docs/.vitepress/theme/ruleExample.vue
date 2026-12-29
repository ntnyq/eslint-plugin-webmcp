<script setup lang="ts">
defineProps<{
  kind: 'correct' | 'incorrect'
}>()
</script>

<template>
  <section
    class="relative my-6 rounded-lg border border-solid border-[var(--vp-c-divider)] bg-[var(--vp-code-block-bg)]"
    :class="[
      '[&>h2]:!m-0 [&>h2]:!border-t-0 [&>h2]:!py-0 [&>h2]:pl-12 [&>h2]:rounded-t-lg',
      '[&>h2]:!text-[15px] [&>h2]:!leading-[46px] [&>h2]:!tracking-normal',
      kind === 'correct'
        ? '[&>h2]:bg-[var(--vp-c-success-soft)]'
        : '[&>h2]:bg-[var(--vp-c-danger-soft)]',
      '[&>div]:!static [&>div]:!m-0 [&>div]:!overflow-visible [&>div]:!rounded-t-none [&>div]:!rounded-b-lg',
      '[&_.copy]:!top-[3px] [&_.copy]:!end-1 [&_.copy]:!opacity-100',
      '[&_.copy:not(:hover):not(.copied)]:!bg-transparent [&_.copy:not(:hover):not(.copied)]:!border-transparent',
      '[&_.lang]:!top-[11px] [&_.lang]:!end-13 [&_pre]:!overflow-x-auto',
    ]"
  >
    <span
      class="pointer-events-none absolute left-5 top-[14px] z-1 text-base"
      :class="
        kind === 'correct'
          ? 'i-lucide-circle-check text-[var(--vp-c-success-1)]'
          : 'i-lucide-circle-x text-[var(--vp-c-danger-1)]'
      "
      aria-hidden="true"
    />
    <slot />
  </section>
</template>
