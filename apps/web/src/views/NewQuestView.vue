<script setup lang="ts">
import {
  COUNTER_WEIGHT,
  DIFFICULTY_VALUE,
  SKILL_INFO,
  SKILLS,
  type Difficulty,
  type QuestType,
  type Skill,
} from '@levelup/shared'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import ChoiceGroup from '@/components/ChoiceGroup.vue'
import { useGame } from '@/stores/game'

const game = useGame()
const router = useRouter()
const title = ref('')
const type = ref<QuestType>('repeat')
const skill = ref<Skill | ''>('')
const perWeek = ref(3)
const target = ref(10)
const unit = ref('')
const difficulty = ref<Difficulty>('medium')
const who = ref<'me' | 'shared' | 'secret'>('me')

const whoOptions = computed(() =>
  game.state?.partner
    ? [
        { value: 'me' as const, label: 'Moi' },
        { value: 'shared' as const, label: 'Nous deux' },
        { value: 'secret' as const, label: 'Secrète' },
      ]
    : [{ value: 'me' as const, label: 'Moi' }],
)
const worth = computed(() => {
  const value = DIFFICULTY_VALUE[difficulty.value]
  if (type.value === 'counter') return `${value * COUNTER_WEIGHT} dégâts au total`
  return `${value} dégâts par réussite`
})

async function submit() {
  if (!skill.value) return
  const added = await game.addQuest({
    title: title.value,
    type: type.value,
    difficulty: difficulty.value,
    skill: skill.value,
    perWeek: perWeek.value,
    target: type.value === 'counter' ? target.value : 1,
    unit: type.value === 'counter' ? unit.value : '',
    shared: who.value === 'shared',
    secret: who.value === 'secret',
  })
  if (added) await router.push('/quetes')
}
</script>

<template>
  <main class="page">
    <RouterLink to="/quetes">Retour</RouterLink>
    <h1>Crée ta quête</h1>
    <form class="form" @submit.prevent="submit">
      <label class="field">
        Ton objectif
        <input v-model.trim="title" required maxlength="80" />
      </label>
      <label class="field">
        Métier
        <select v-model="skill" required>
          <option value="" disabled>Choisis un métier</option>
          <option v-for="id in SKILLS" :key="id" :value="id">
            {{ SKILL_INFO[id].name }} · {{ SKILL_INFO[id].about }}
          </option>
        </select>
      </label>
      <ChoiceGroup
        v-model="type"
        label="Type"
        :options="[
          { value: 'repeat', label: 'Répétée' },
          { value: 'once', label: 'Unique' },
          { value: 'counter', label: 'Compteur' },
        ]"
      />
      <ChoiceGroup
        v-if="type === 'repeat'"
        v-model="perWeek"
        label="Fois par semaine"
        :options="
          [1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: n, label: n === 7 ? 'Tous' : String(n) }))
        "
      />
      <div v-if="type === 'counter'" class="pair">
        <label class="field">
          Total à atteindre
          <input v-model.number="target" type="number" min="1" max="100000" required />
        </label>
        <label class="field">
          Unité
          <input v-model.trim="unit" maxlength="20" placeholder="pages" />
        </label>
      </div>
      <ChoiceGroup
        v-model="difficulty"
        label="Difficulté"
        :options="[
          { value: 'easy', label: 'Facile · 10' },
          { value: 'medium', label: 'Moyen · 25' },
          { value: 'hard', label: 'Épique · 50' },
        ]"
      />
      <ChoiceGroup v-model="who" label="Pour qui" :options="whoOptions" />
      <p class="card">{{ worth }}</p>
      <button type="submit" class="cta" :disabled="game.busy">Ajouter la quête</button>
    </form>
  </main>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.pair {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 8px;
}
</style>
