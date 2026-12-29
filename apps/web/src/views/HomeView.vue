<script setup lang="ts">
import { bossOf, daysInMonth, TIER_RATIO, XP_PER_LEVEL } from '@levelup/shared'
import { computed, ref } from 'vue'
import BossArt from '@/components/BossArt.vue'
import HeroArt from '@/components/HeroArt.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import QuestRow from '@/components/QuestRow.vue'
import TierBar from '@/components/TierBar.vue'
import { monthName, percent, weekOf } from '@/format'
import { useGame } from '@/stores/game'

const game = useGame()
const state = computed(() => game.state)
const boss = computed(() => bossOf(state.value?.season.month ?? '2027-01'))
const left = computed(() => {
  const s = state.value
  return s ? daysInMonth(s.season.month) - Number(s.today.slice(8)) : 0
})
const next = computed(() => {
  const s = state.value?.season
  if (!s || !s.planned) return 'Choisis tes quêtes pour réveiller le boss.'
  const step = (
    [
      ['bronze', TIER_RATIO.bronze],
      ['argent', TIER_RATIO.silver],
      ['or', TIER_RATIO.gold],
    ] as const
  ).find(([, at]) => s.progress < at - 1e-9)
  return step
    ? `encore ${percent(step[1]) - percent(s.progress)} % pour le palier ${step[0]}`
    : 'palier or atteint !'
})
const week = computed(() => {
  const s = state.value
  if (!s) return []
  const mine = new Set(s.quests.flatMap((q) => q.myDates))
  return weekOf(s.today).map((day, i) => ({
    day,
    letter: 'LMMJVSD'[i],
    done: mine.has(day),
    joker: s.me.streak.jokerDays.includes(day),
    today: day === s.today,
  }))
})

const SEEN = 'levelup.seenSummary'
const seen = ref(localStorage.getItem(SEEN))
const summary = computed(() => {
  const last = state.value?.history[0]
  return last && last.month !== seen.value ? last : null
})
function dismiss(month: string) {
  localStorage.setItem(SEEN, month)
  seen.value = month
}
</script>

<template>
  <main v-if="state" class="page">
    <header class="row">
      <RouterLink to="/perso" aria-label="Voir mon perso">
        <HeroArt :color="state.me.color" :equipped="state.me.equipped" :size="56" />
      </RouterLink>
      <div class="grow">
        <p class="muted">{{ monthName(state.season.month) }} · encore {{ left }} jours</p>
        <h1>Salut {{ state.me.name }}</h1>
      </div>
      <div class="level">
        <strong>Niveau {{ state.me.level }}</strong>
        <ProgressBar
          :value="state.me.xp % XP_PER_LEVEL"
          :max="XP_PER_LEVEL"
          label="XP"
          :height="8"
        />
        <small class="muted">{{ state.me.xp % XP_PER_LEVEL }} / {{ XP_PER_LEVEL }} XP</small>
      </div>
    </header>

    <p v-if="state.me.onVacation" class="card">Mode vacances : le boss fait la sieste.</p>
    <RouterLink
      v-if="summary"
      class="second"
      :to="`/bilan/${summary.month}`"
      @click="dismiss(summary.month)"
    >
      Voir le bilan de {{ monthName(summary.month).toLowerCase() }}
    </RouterLink>
    <RouterLink v-if="state.me.chests" class="second" to="/malle">Une malle à ouvrir</RouterLink>

    <section class="card center" aria-label="Boss du mois">
      <BossArt :name="boss.name" :color="boss.color" />
      <h2>{{ boss.name }}</h2>
      <TierBar :progress="state.season.progress" />
      <p class="muted" aria-live="polite">{{ percent(state.season.progress) }} % · {{ next }}</p>
    </section>

    <RouterLink class="week" to="/semaine" aria-label="Voir ma semaine">
      <span
        v-for="d in week"
        :key="d.day"
        :class="{ done: d.done, joker: d.joker, today: d.today }"
      >
        {{ d.letter }}
      </span>
    </RouterLink>

    <div class="row">
      <h2>Tes coups du jour</h2>
      <strong class="streak">Série : {{ state.me.streak.current }} j</strong>
    </div>
    <ul v-if="state.quests.length">
      <template v-for="quest in state.quests" :key="quest.id">
        <QuestRow
          v-if="quest.ownerId === null || quest.ownerId === state.me.id"
          :quest="quest"
          :date="state.today"
        />
      </template>
    </ul>
    <template v-else>
      <RouterLink class="cta" to="/coffres">Préparer le mois</RouterLink>
    </template>
  </main>
  <main v-else class="page center"><p>Chargement…</p></main>
</template>

<style scoped>
.grow {
  flex: 1;
}
.level {
  width: 104px;
  text-align: right;
}
.week {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
  color: var(--muted);
}
.week span {
  height: 44px;
  border-radius: 12px;
  background: var(--card);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
}
.week .today {
  border: 2px solid var(--accent);
}
.week .done {
  background: var(--accent);
  color: var(--ink);
}
.week .joker {
  background: #ffd166;
  color: var(--ink);
}
.streak {
  color: #ffd166;
}
</style>
