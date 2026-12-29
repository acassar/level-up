<script setup lang="ts">
defineProps<{ value: number; max: number; label: string; color?: string; height?: number }>()
</script>

<template>
  <div
    class="bar"
    role="progressbar"
    :aria-label="label"
    :aria-valuenow="value"
    aria-valuemin="0"
    :aria-valuemax="max"
    :style="{ height: `${height ?? 10}px` }"
  >
    <span
      :style="{
        width: `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%`,
        background: color ?? 'var(--accent)',
      }"
    />
  </div>
</template>
