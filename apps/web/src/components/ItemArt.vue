<script setup lang="ts">
import { baseId } from '@levelup/shared'
import { computed } from 'vue'
import { COMPANIONS, OUTFITS, THEMES } from '@/art/items'

const props = withDefaults(defineProps<{ id: string; size?: number }>(), { size: 56 })
const outfit = computed(() => OUTFITS[baseId(props.id)])
const theme = computed(() => THEMES[props.id])
</script>

<template>
  <svg
    :width="size"
    :height="size"
    :class="id.split('~')[1]"
    :viewBox="outfit?.view ?? '0 0 64 64'"
    aria-hidden="true"
  >
    <g v-if="outfit" v-html="outfit.svg" />
    <template v-else-if="theme">
      <rect x="4" y="8" width="56" height="48" rx="12" :fill="theme.bg" stroke="#ffffff55" />
      <rect x="12" y="18" width="40" height="14" rx="5" :fill="theme.raised" />
      <rect x="12" y="38" width="40" height="10" rx="5" :fill="theme.accent" />
    </template>
    <g v-else v-html="COMPANIONS[baseId(id)]" />
  </svg>
</template>
