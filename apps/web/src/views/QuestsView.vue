<script setup lang="ts">
import {
  DIFFICULTY_VALUE,
  QUEST_IDEAS,
  SKILL_INFO,
  SKILLS,
  type QuestIdea,
  type Skill,
} from '@levelup/shared'
import { computed, ref } from 'vue'
import { DIFFICULTY_LABEL, frequency, monthName } from '@/format'
import { useGame } from '@/stores/game'

const game = useGame()
const skill = ref<Skill>('athlete')
const chosen = computed(
  () =>
    new Set(
      game.state?.quests
        .filter((q) => q.ownerId === null || q.ownerId === game.state?.me.id)
        .map((q) => q.title),
    ),
)
const ideas = computed(() => QUEST_IDEAS.filter((i) => i.skill === skill.value))

function add(idea: QuestIdea) {
  void game.addQuest(idea)
}
</script>

<template>
  <main v-if="game.state" class="page">
    <div>
      <p class="muted">Saison de {{ monthName(game.state.season.month).toLowerCase() }}</p>
      <h1>Choisis tes quêtes</h1>
    </div>

    <ul v-if="game.state.quests.length">
      <li v-for="q in game.state.quests" :key="q.id">
        <RouterLink class="card row quest" :to="`/quetes/${q.id}`">
          <span>
            <strong>{{ q.title }}</strong><br />
            <small class="muted"
              ><template v-if="q.skill">{{ SKILL_INFO[q.skill].name }} · </template>
              {{ frequency(q) }}</small
            >
          </span>
          <small class="muted">
            {{
              q.ownerId === null
                ? 'Commune'
                : q.ownerId === game.state.me.id
                  ? 'À moi'
                  : game.state.partner?.name
            }}
          </small>
        </RouterLink>
      </li>
    </ul>
    <p class="muted">
      La moitié de tes quêtes suffit pour le bronze. 3 à 7 quêtes par personne, c’est un bon rythme.
    </p>

    <h2>Des idées</h2>
    <div class="chips">
      <button
        v-for="id in SKILLS"
        :key="id"
        type="button"
        :class="{ on: id === skill }"
        :aria-pressed="id === skill"
        @click="skill = id"
      >
        {{ SKILL_INFO[id].name }}
      </button>
    </div>
    <p class="muted">{{ SKILL_INFO[skill].about }}</p>
    <p v-if="!game.state.partner && ideas.some((i) => i.shared)" class="muted">
      Les quêtes communes se jouent à deux : <RouterLink to="/duo">inviter quelqu’un</RouterLink>.
    </p>
    <ul>
      <li v-for="idea in ideas" :key="idea.title" class="card row">
        <span>
          <strong>{{ idea.title }}</strong><br />
          <small class="muted">
            {{ idea.shared ? 'À deux · ' : '' }}{{ frequency(idea) }} ·
            {{ DIFFICULTY_LABEL[idea.difficulty] }} ({{ DIFFICULTY_VALUE[idea.difficulty] }})
          </small>
        </span>
        <button
          type="button"
          class="add"
          :aria-label="`Ajouter ${idea.title}`"
          :disabled="game.busy || chosen.has(idea.title) || (idea.shared && !game.state.partner)"
          @click="add(idea)"
        >
          {{ chosen.has(idea.title) ? '✓' : '+' }}
        </button>
      </li>
    </ul>
    <RouterLink class="second" to="/quetes/nouvelle">Créer ma propre quête</RouterLink>
    <RouterLink class="second" to="/coffres">Choisir les trois coffres</RouterLink>
  </main>
</template>

<style scoped>
.quest {
  color: var(--text);
}
.chips {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.chips button,
.add {
  min-height: 44px;
  border: 0;
  border-radius: 14px;
  background: var(--raised);
  color: var(--text);
  font-weight: 800;
}
.chips button.on {
  background: var(--accent);
  color: var(--ink);
}
.add {
  flex: none;
  width: 44px;
  font-size: 20px;
}
.add:disabled {
  opacity: 0.6;
}
</style>
