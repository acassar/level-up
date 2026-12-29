<script setup lang="ts">
import { percent } from '@/format'
import ProgressBar from './ProgressBar.vue'

defineProps<{ progress: number }>()
const marks = [
  { at: 50, label: 'Bronze', color: '#ffab73' },
  { at: 70, label: 'Argent', color: '#dfe3f5' },
  { at: 90, label: 'Or', color: '#ffd166' },
]
</script>

<template>
  <div class="tiers">
    <div class="track">
      <ProgressBar
        :value="percent(progress)"
        :max="100"
        :height="16"
        color="#ff5d73"
        label="Avancée contre le boss"
      />
      <i v-for="m in marks" :key="m.at" :style="{ left: `${m.at}%` }" />
    </div>
    <div class="labels">
      <span v-for="m in marks" :key="m.at" :style="{ left: `${m.at}%`, color: m.color }">
        {{ m.label }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.tiers {
  align-self: stretch;
}
.track {
  position: relative;
}
.track i {
  position: absolute;
  top: 0;
  width: 3px;
  height: 16px;
  background: #f4f2ff;
}
.labels {
  position: relative;
  height: 18px;
  font-size: 12px;
  font-weight: 800;
}
.labels span {
  position: absolute;
  transform: translateX(-50%);
}
</style>
