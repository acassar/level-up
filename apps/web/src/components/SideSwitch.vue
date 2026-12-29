<script setup lang="ts">
import { computed } from 'vue'
import { percent } from '@/format'
import { useGame } from '@/stores/game'

const game = useGame()
// Le boss vit côté Duo ; son avancée reste visible depuis Solo.
const boss = computed(() => percent(game.state?.season.progress ?? 0))
</script>

<template>
  <div class="sides" role="group" aria-label="Solo ou Duo">
    <RouterLink to="/" active-class="" exact-active-class="on">Solo</RouterLink>
    <RouterLink to="/duo" active-class="" exact-active-class="on">
      Duo · boss {{ boss }} %
    </RouterLink>
  </div>
</template>

<style scoped>
.sides {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 4px;
  border-radius: 18px;
  background: var(--card);
}
a {
  min-height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
  font-weight: 800;
}
a.on {
  background: var(--accent);
  color: var(--ink);
}
</style>
