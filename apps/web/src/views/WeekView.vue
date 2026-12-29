<script setup lang="ts">
import { DIFFICULTY_VALUE } from '@levelup/shared'
import { computed } from 'vue'
import ProgressBar from '@/components/ProgressBar.vue'
import { weekOf } from '@/format'
import { useGame } from '@/stores/game'

const game = useGame()
const rows = computed(() => {
  const s = game.state
  if (!s) return []
  const week = new Set(weekOf(s.today))
  return s.quests
    .filter((q) => q.ownerId === null || q.ownerId === s.me.id)
    .map((q) => ({
      quest: q,
      done: q.myDates.filter((d) => week.has(d)).length,
      goal: q.type === 'repeat' ? q.perWeek : 1,
    }))
})
const hits = computed(() =>
  rows.value.reduce(
    (sum, r) =>
      r.quest.type === 'counter' ? sum : sum + r.done * DIFFICULTY_VALUE[r.quest.difficulty],
    0,
  ),
)
</script>

<template>
  <main v-if="game.state" class="page">
    <RouterLink to="/">Retour</RouterLink>
    <h1>Ta semaine</h1>
    <p class="card">Environ {{ hits }} dégâts à ton actif cette semaine.</p>
    <ul>
      <li v-for="r in rows" :key="r.quest.id">
        <RouterLink class="card week" :to="`/quetes/${r.quest.id}`">
          <span class="row">
            <strong>{{ r.quest.title }}</strong>
            <small class="muted">
              <template v-if="r.quest.type === 'counter'"
                >{{ r.quest.progress }} / {{ r.quest.target }}</template
              >
              <template v-else>{{ r.done }} / {{ r.goal }}</template>
            </small>
          </span>
          <ProgressBar
            :value="r.quest.type === 'counter' ? r.quest.progress : r.done"
            :max="r.quest.type === 'counter' ? r.quest.target : r.goal"
            :label="r.quest.title"
          />
        </RouterLink>
      </li>
    </ul>
    <p class="muted">Une quête trop lourde ? Ouvre-la pour l’alléger ou la retirer.</p>
  </main>
</template>

<style scoped>
.week {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: var(--text);
}
</style>
