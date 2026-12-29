<script setup lang="ts">
import {
  rankOf,
  SKILL_INFO,
  SKILL_ITEM_LEVELS,
  SKILL_ITEMS,
  progressOf,
  SKILL_CURVE,
  skillLevel,
  SKILLS,
  type Skill,
  type SkillXp,
} from '@levelup/shared'
import { computed } from 'vue'
import ProgressBar from './ProgressBar.vue'

const props = defineProps<{ xp: SkillXp }>()
// Les métiers les plus travaillés d'abord : chacun voit son perso se dessiner.
const skills = computed(() => [...SKILLS].sort((a, b) => props.xp[b] - props.xp[a]))

function next(skill: Skill) {
  const level = skillLevel(props.xp[skill])
  const i = SKILL_ITEM_LEVELS.findIndex((at) => level < at)
  return i < 0 ? null : `${SKILL_ITEMS[skill][i]!.name} au niveau ${SKILL_ITEM_LEVELS[i]}`
}
</script>

<template>
  <ul>
    <li v-for="id in skills" :key="id" class="card">
      <div class="row">
        <strong :style="{ color: SKILL_INFO[id].color }">{{ SKILL_INFO[id].name }}</strong>
        <small>{{ rankOf(skillLevel(xp[id])) }} · niveau {{ skillLevel(xp[id]) }}</small>
      </div>
      <ProgressBar
        :value="progressOf(SKILL_CURVE, xp[id]).into"
        :max="progressOf(SKILL_CURVE, xp[id]).need"
        :color="SKILL_INFO[id].color"
        :label="`XP ${SKILL_INFO[id].name}`"
        :height="8"
      />
      <small class="muted">
        {{ progressOf(SKILL_CURVE, xp[id]).into }} / {{ progressOf(SKILL_CURVE, xp[id]).need }} XP
        <template v-if="next(id)"> · {{ next(id) }}</template>
      </small>
    </li>
  </ul>
</template>
