<script setup lang="ts">
import { reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import { monthName } from '@/format'
import { useGame } from '@/stores/game'

const game = useGame()
const router = useRouter()
const form = reactive({ bronze: '', silver: '', gold: '' })
const chests = [
  { key: 'bronze', label: 'Coffre bronze · 50 %', color: '#ffab73', example: 'Un brunch' },
  { key: 'silver', label: 'Coffre argent · 70 %', color: '#dfe3f5', example: 'Un resto' },
  { key: 'gold', label: 'Coffre or · 90 %', color: '#ffd166', example: 'Un week-end' },
] as const

// Rempli une seule fois, pour qu'un rafraîchissement n'écrase pas la saisie.
const stop = watch(
  () => game.state?.season.rewards,
  (rewards) => {
    if (!rewards) return
    Object.assign(form, rewards)
    queueMicrotask(() => stop())
  },
  { immediate: true },
)

async function submit() {
  if (await game.setRewards({ ...form })) await router.push('/quetes')
}
</script>

<template>
  <main v-if="game.state" class="page">
    <div>
      <p class="muted">Saison de {{ monthName(game.state.season.month).toLowerCase() }}</p>
      <h1>{{ game.state.partner ? 'Vos trois coffres' : 'Tes trois coffres' }}</h1>
    </div>
    <p>De vraies récompenses, décidées avant de commencer. Le plus haut palier atteint s’ouvre.</p>
    <form class="form" @submit.prevent="submit">
      <label
        v-for="c in chests"
        :key="c.key"
        class="card field"
        :style="{ border: `2px solid ${c.color}` }"
      >
        <span :style="{ color: c.color }">{{ c.label }}</span>
        <input v-model="form[c.key]" maxlength="80" :placeholder="c.example" />
      </label>
      <button type="submit" class="cta" :disabled="game.busy">Choisir les quêtes</button>
    </form>
  </main>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
</style>
