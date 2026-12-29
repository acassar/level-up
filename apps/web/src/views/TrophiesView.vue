<script setup lang="ts">
import { bossOf } from '@levelup/shared'
import BossArt from '@/components/BossArt.vue'
import { monthName, TIER_LABEL } from '@/format'
import { useGame } from '@/stores/game'

const game = useGame()
</script>

<template>
  <main v-if="game.state" class="page">
    <h1>Trophées</h1>
    <p v-if="!game.state.history.length" class="muted">
      Ton premier boss est en cours. Son trophée arrivera à la fin du mois.
    </p>
    <div class="grid">
      <RouterLink
        v-for="s in game.state.history"
        :key="s.month"
        class="card center trophy"
        :class="{ lost: s.tier === 'none' }"
        :to="`/bilan/${s.month}`"
      >
        <BossArt
          :name="bossOf(s.month).name"
          :color="bossOf(s.month).color"
          :size="64"
          :defeated="s.tier !== 'none'"
        />
        <strong>{{ monthName(s.month) }}</strong>
        <small class="muted">{{ s.tier === 'none' ? 'enfui' : TIER_LABEL[s.tier] }}</small>
      </RouterLink>
    </div>
    <div class="card row">
      <span>
        <strong>Jokers de série</strong><br />
        <small class="muted">Ils sauvent ta série un jour raté. Deux par mois.</small>
      </span>
      <strong class="big">{{ game.state.me.streak.jokersLeft }}</strong>
    </div>
  </main>
</template>

<style scoped>
.trophy {
  color: var(--text);
}
.lost {
  opacity: 0.7;
}
.big {
  font-size: 28px;
  color: var(--accent);
}
</style>
