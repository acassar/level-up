<script setup lang="ts">
import {
  SKILL_INFO,
  SKILL_ITEM_LEVELS,
  SKILL_ITEMS,
  SKILL_XP_PER_LEVEL,
  SKILLS,
  type Skill,
  type SkillXp,
} from '@levelup/shared'
import { computed } from 'vue'
import ItemArt from './ItemArt.vue'

const props = defineProps<{ xp: SkillXp; active: Skill[] }>()

/** L'objet de métier le plus proche : celui auquel il manque le moins d'XP. */
// Seulement les métiers qu'on travaille (ou tous, pour un perso tout neuf).
const next = computed(() => {
  const mine = SKILLS.filter((s) => props.xp[s] > 0 || props.active.includes(s))
  return (mine.length ? mine : SKILLS)
    .flatMap((skill) => {
      const i = SKILL_ITEM_LEVELS.findIndex(
        (level) => props.xp[skill] < (level - 1) * SKILL_XP_PER_LEVEL,
      )
      if (i < 0) return []
      const left = (SKILL_ITEM_LEVELS[i]! - 1) * SKILL_XP_PER_LEVEL - props.xp[skill]
      return [{ skill, item: SKILL_ITEMS[skill][i]!, left }]
    })
    .sort((a, b) => a.left - b.left)[0]
})
</script>

<template>
  <RouterLink v-if="next" class="card row reward" to="/perso">
    <ItemArt :id="next.item.id" />
    <span>
      <small class="muted">Prochaine récompense</small><br />
      <strong>{{ next.item.name }}</strong><br />
      <small>encore {{ next.left }} XP en {{ SKILL_INFO[next.skill].name }}</small>
    </span>
  </RouterLink>
</template>

<style scoped>
.reward {
  justify-content: flex-start;
  color: var(--text);
}
</style>
