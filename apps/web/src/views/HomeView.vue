<script setup lang="ts">
import {
  daysInMonth,
  SKILL_INFO,
  skillLevel,
  SKILLS,
  HERO_CURVE,
  progressOf,
} from '@levelup/shared'
import { computed, ref } from 'vue'
import HeroArt from '@/components/HeroArt.vue'
import NextReward from '@/components/NextReward.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import QuestRow from '@/components/QuestRow.vue'
import SideSwitch from '@/components/SideSwitch.vue'
import { monthName, weekOf } from '@/format'
import { useGame } from '@/stores/game'

const game = useGame()
const state = computed(() => game.state)
const left = computed(() => {
  const s = state.value
  return s ? daysInMonth(s.season.month) - Number(s.today.slice(8)) : 0
})
// Les trois métiers les plus travaillés : ce qui fait le perso de chacun.
const top = computed(() => {
  const xp = state.value?.me.skills
  return xp
    ? SKILLS.filter((s) => xp[s] > 0)
        .sort((a, b) => xp[b] - xp[a])
        .slice(0, 3)
    : []
})
const active = computed(() =>
  (state.value?.quests ?? []).flatMap((q) =>
    q.skill && (q.ownerId === null || q.ownerId === state.value?.me.id) ? [q.skill] : [],
  ),
)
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
    <SideSwitch />
    <div>
      <p class="muted">{{ monthName(state.season.month) }} · encore {{ left }} jours</p>
      <h1>Salut {{ state.me.name }}</h1>
    </div>

    <section class="card center" aria-label="Ton perso">
      <RouterLink to="/perso" aria-label="Voir mon perso">
        <HeroArt :color="state.me.color" :equipped="state.me.equipped" :size="150" />
      </RouterLink>
      <h2>Niveau {{ state.me.level }}</h2>
      <ProgressBar
        class="wide"
        :value="progressOf(HERO_CURVE, state.me.xp).into"
        :max="progressOf(HERO_CURVE, state.me.xp).need"
        label="XP"
      />
      <small class="muted"
        >{{ progressOf(HERO_CURVE, state.me.xp).into }} /
        {{ progressOf(HERO_CURVE, state.me.xp).need }} XP</small
      >
      <div v-if="top.length" class="jobs">
        <span v-for="id in top" :key="id" :style="{ color: SKILL_INFO[id].color }">
          {{ SKILL_INFO[id].name }} {{ skillLevel(state.me.skills[id]) }}
        </span>
      </div>
    </section>
    <NextReward :xp="state.me.skills" :active="active" />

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
      <h2>Tes quêtes du jour</h2>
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
.wide {
  align-self: stretch;
}
.jobs {
  display: flex;
  gap: 14px;
  font-weight: 800;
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
