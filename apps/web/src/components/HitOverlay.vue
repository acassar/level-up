<script setup lang="ts">
import { bossOf, monthOf } from '@levelup/shared'
import { computed, nextTick, ref, watch } from 'vue'
import BossArt from '@/components/BossArt.vue'
import { TIER_LABEL } from '@/format'
import { useGame } from '@/stores/game'

const game = useGame()
const button = ref<HTMLButtonElement>()
const boss = computed(() => bossOf(monthOf(game.today || '2027-01-01')))

watch(
  () => game.hit,
  async (hit) => {
    if (!hit) return
    await nextTick()
    button.value?.focus()
  },
)
</script>

<template>
  <div v-if="game.hit" class="overlay center" role="dialog" aria-modal="true" aria-labelledby="hit">
    <p class="damage">+{{ game.hit.damage }} dégâts</p>
    <BossArt :name="boss.name" :color="boss.color" :size="180" />
    <h1 id="hit">{{ game.hit.combo ? 'Coup combo !' : 'Coup porté !' }}</h1>
    <p v-if="game.hit.tier">Palier {{ TIER_LABEL[game.hit.tier] }} atteint.</p>
    <p v-if="game.hit.level">Niveau {{ game.hit.level }} : une malle t’attend.</p>
    <RouterLink v-if="game.hit.level" class="second" to="/malle" @click="game.hit = null">
      Ouvrir la malle
    </RouterLink>
    <button ref="button" type="button" class="cta" @click="game.hit = null">Continuer</button>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 10;
  background: var(--bg);
  justify-content: center;
  padding: 24px;
  overflow: auto;
}
.damage {
  font-family: 'Baloo 2 Variable', system-ui, sans-serif;
  font-size: 48px;
  color: #ff8a65;
}
h1 {
  color: var(--accent);
}
button,
.second {
  width: min(320px, 100%);
}
</style>
