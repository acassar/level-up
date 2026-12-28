<script setup lang="ts">
import { addDays, bossOf } from '@levelup/shared'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import BossArt from '@/components/BossArt.vue'
import QuestRow from '@/components/QuestRow.vue'
import { monthName, TIER_LABEL } from '@/format'
import { useGame } from '@/stores/game'

const game = useGame()
const month = String(useRoute().params.month)
const summary = computed(() => game.state?.history.find((s) => s.month === month))
const reward = computed(() => {
  const s = summary.value
  return s && s.tier !== 'none' ? s.rewards[s.tier] : ''
})
</script>

<template>
  <main v-if="game.state && summary" class="page">
    <RouterLink to="/trophees">Retour</RouterLink>
    <div class="center">
      <p class="muted">Bilan de {{ monthName(month).toLowerCase() }}</p>
      <h1>
        {{
          summary.tier === 'none' ? 'Le boss s’est enfui' : `Palier ${TIER_LABEL[summary.tier]} !`
        }}
      </h1>
      <BossArt
        :name="bossOf(month).name"
        :color="bossOf(month).color"
        :size="150"
        :defeated="summary.tier !== 'none'"
      />
    </div>
    <div class="stats">
      <p class="card">
        <strong>{{ summary.damage }} / {{ summary.planned }}</strong
        ><br />dégâts
      </p>
      <p class="card">
        <strong>{{ summary.checkedDays }}</strong><br />jours actifs
      </p>
      <p class="card">
        <strong>+{{ summary.xp }}</strong
        ><br />XP, dont {{ summary.bonus }} de palier
      </p>
      <p class="card">
        <strong>{{ summary.combos }}</strong><br />combos
      </p>
    </div>
    <p v-if="reward" class="card reward">
      Coffre {{ TIER_LABEL[summary.tier] }} ouvert : {{ reward }}
    </p>
    <p v-else-if="summary.tier === 'none'" class="card">
      Il reviendra. Ton XP, ton niveau et tes objets restent.
    </p>
    <template v-if="!summary.closed">
      <p class="card">Le dernier jour reste ouvert jusqu’à ce soir.</p>
      <ul>
        <template v-for="q in game.state.yesterdayQuests" :key="q.id">
          <QuestRow
            v-if="q.ownerId === null || q.ownerId === game.state.me.id"
            :quest="q"
            :date="addDays(game.today, -1)"
          />
        </template>
      </ul>
    </template>
    <RouterLink class="cta" to="/coffres">Préparer le mois</RouterLink>
  </main>
  <main v-else class="page center">
    <p>Pas de bilan pour ce mois.</p>
    <RouterLink to="/">Retour</RouterLink>
  </main>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.stats strong {
  font-size: 24px;
}
.reward {
  background: #ffd166;
  color: #16132b;
  text-align: center;
  font-weight: 800;
}
</style>
