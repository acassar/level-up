<script setup lang="ts">
import { DIFFICULTY_VALUE, type QuestView } from '@levelup/shared'
import { computed } from 'vue'
import { frequency } from '@/format'
import { useGame } from '@/stores/game'

const props = defineProps<{ quest: QuestView; date: string }>()
const game = useGame()

const today = computed(() => props.quest.myDates.includes(props.date))
// Une quête unique reste faite les jours suivants.
const earlier = computed(
  () => props.quest.type === 'once' && !today.value && props.quest.myDates.length > 0,
)
const done = computed(() => today.value || earlier.value)
const counter = computed(() => props.quest.type === 'counter')
const sub = computed(() => {
  const q = props.quest
  if (counter.value) return `${q.progress} / ${q.target} ${q.unit}`
  const shared = q.ownerId === null ? 'Quête commune · ' : ''
  return shared + frequency(q)
})
</script>

<template>
  <li class="quest">
    <button
      v-if="!counter"
      class="box"
      :class="{ on: done }"
      :aria-pressed="done"
      :aria-label="`${quest.title} : ${done ? 'fait' : 'à faire'}`"
      :disabled="game.busy || earlier"
      @click="game.check(quest.id, date, !done)"
    >
      {{ done ? '✓' : '' }}
    </button>
    <RouterLink
      v-else
      class="box on"
      :to="`/quetes/${quest.id}`"
      :aria-label="`Avancer : ${quest.title}`"
    >
      +
    </RouterLink>
    <RouterLink class="text" :to="`/quetes/${quest.id}`">
      <strong>{{ quest.title }}</strong>
      <small>{{ sub }}</small>
    </RouterLink>
    <span class="damage">+{{ DIFFICULTY_VALUE[quest.difficulty] }}</span>
  </li>
</template>

<style scoped>
.quest {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--card);
  border-radius: 16px;
  padding: 8px 12px;
  min-height: 60px;
}
.box {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  border: 2px solid var(--accent);
  background: transparent;
  color: var(--ink);
  font-weight: 800;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.box.on {
  background: var(--accent);
}
.text {
  flex: 1;
  display: flex;
  flex-direction: column;
  color: var(--text);
  min-width: 0;
}
.damage {
  color: #ff8a65;
  font-weight: 800;
}
</style>
