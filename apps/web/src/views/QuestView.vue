<script setup lang="ts">
import { addDays, monthDays, monthOf, SKILL_INFO } from '@levelup/shared'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DIFFICULTY_LABEL, frequency } from '@/format'
import { useGame } from '@/stores/game'

const game = useGame()
const router = useRouter()
const id = Number(useRoute().params.id)

// Le 1er du mois, les quêtes d'hier restent ouvertes.
const past = computed(() => game.state?.yesterdayQuests.find((q) => q.id === id))
const quest = computed(() => game.state?.quests.find((q) => q.id === id) ?? past.value)
const mine = computed(
  () => quest.value && (quest.value.ownerId === null || quest.value.ownerId === game.state?.me.id),
)
const month = computed(() =>
  past.value ? monthOf(addDays(game.today, -1)) : (game.state?.season.month ?? '2027-01'),
)
const days = computed(() => monthDays(month.value))
const done = computed(() => new Set(mine.value ? quest.value?.myDates : quest.value?.partnerDates))
const yesterday = computed(() => addDays(game.today, -1))
const dates = computed(() =>
  [
    { date: game.today, label: 'aujourd’hui' },
    { date: yesterday.value, label: 'hier' },
  ].filter((d) => monthOf(d.date) === month.value && d.date >= (quest.value?.startDate ?? '')),
)
const amount = ref(1)

async function remove() {
  if (!confirm('Retirer cette quête ? Les jours passés restent comptés.')) return
  if (await game.removeQuest(id)) await router.push('/quetes')
}
</script>

<template>
  <main v-if="game.state && quest" class="page">
    <RouterLink to="/">Retour</RouterLink>
    <div>
      <p class="muted">{{ frequency(quest) }} · {{ DIFFICULTY_LABEL[quest.difficulty] }}</p>
      <h1>{{ quest.title }}</h1>
    </div>

    <div class="card calendar" aria-label="Jours cochés ce mois-ci">
      <span
        v-for="day in days"
        :key="day"
        :class="{ done: done.has(day), today: day === game.today }"
        :aria-label="`${Number(day.slice(8))}${done.has(day) ? ', fait' : ''}`"
      >
        {{ Number(day.slice(8)) }}
      </span>
    </div>
    <p class="card">
      <template v-if="quest.type === 'counter'">
        {{ quest.progress }} / {{ quest.target }} {{ quest.unit }}
      </template>
      <template v-else>{{ done.size }} fois sur {{ quest.expected }} attendues</template>
      · {{ quest.damage }} dégâts
      <template v-if="quest.skill"> · {{ SKILL_INFO[quest.skill].name }}</template>
    </p>

    <template v-if="mine">
      <label v-if="quest.type === 'counter'" class="field">
        Quantité {{ quest.unit }}
        <input v-model.number="amount" type="number" min="1" max="100000" />
      </label>
      <template v-for="d in dates" :key="d.date">
        <button
          v-if="!quest.myDates.includes(d.date) || quest.type === 'counter'"
          type="button"
          :class="d.date === game.today ? 'cta' : 'second'"
          :disabled="game.busy || !(amount >= 1)"
          @click="game.check(quest.id, d.date, true, amount)"
        >
          {{ quest.type === 'counter' ? 'Ajouter pour' : 'C’est fait' }} {{ d.label }}
        </button>
        <button
          v-if="quest.myDates.includes(d.date)"
          type="button"
          class="second"
          :disabled="game.busy"
          @click="game.check(quest.id, d.date, false)"
        >
          Annuler la coche d’{{ d.label === 'hier' ? 'hier' : 'aujourd’hui' }}
        </button>
      </template>
      <button
        v-if="!past && quest.type === 'repeat' && quest.perWeek > 1"
        type="button"
        class="second"
        :disabled="game.busy"
        @click="game.lighten(quest.id, quest.perWeek - 1)"
      >
        Alléger : {{ quest.perWeek - 1 }} fois par semaine
      </button>
      <button v-if="!past" type="button" class="second" :disabled="game.busy" @click="remove">
        Retirer la quête
      </button>
    </template>
  </main>
  <main v-else class="page center">
    <p>Quête introuvable.</p>
    <RouterLink to="/quetes">Voir les quêtes</RouterLink>
  </main>
</template>

<style scoped>
.calendar {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
}
.calendar span {
  height: 36px;
  border-radius: 10px;
  background: var(--raised);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}
.calendar .today {
  border: 2px solid var(--accent);
}
.calendar .done {
  background: var(--accent);
  color: var(--ink);
}
</style>
