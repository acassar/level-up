<script setup lang="ts">
import {
  ALL_ITEMS,
  itemById,
  SKILL_INFO,
  SKILL_ITEM_LEVELS,
  SKILL_ITEMS,
  SKILLS,
  type Item,
} from '@levelup/shared'
import { computed } from 'vue'
import { useGame } from '@/stores/game'
import ItemArt from './ItemArt.vue'

const game = useGame()
const owned = computed(() => new Set(game.state?.me.items))
// Les familiers d'origine, plus les versions or et étoile une fois obtenues.
const familiars = computed(() =>
  ALL_ITEMS.filter((i) => i.kind === 'companion' && (!i.variant || owned.value.has(i.id))),
)
const total = ALL_ITEMS.filter((i) => i.kind === 'companion' && !i.variant).length
const worn = computed(() => new Set(game.state?.me.equipped))
const count = computed(
  () => familiars.value.filter((f) => !f.variant && owned.value.has(f.id)).length,
)

/** Comment obtenir un familier qu'on n'a pas encore. */
function how(item: Item): string {
  for (const skill of SKILLS) {
    const i = SKILL_ITEMS[skill].findIndex((o) => o.id === item.id)
    if (i >= 0) return `${SKILL_INFO[skill].name} niveau ${SKILL_ITEM_LEVELS[i]}`
  }
  return 'Dans les malles'
}

/** Un seul familier à la fois : le toucher l'emmène ou le laisse à la maison. */
function toggle(item: Item) {
  const others = (game.state?.me.equipped ?? []).filter((id) => itemById(id)?.kind !== 'companion')
  void game.equip(worn.value.has(item.id) ? others : [...others, item.id])
}
</script>

<template>
  <h2>Tes familiers · {{ count }} sur {{ total }}</h2>
  <div class="grid">
    <button
      v-for="f in familiars"
      :key="f.id"
      type="button"
      class="familiar"
      :class="{ on: worn.has(f.id), locked: !owned.has(f.id) }"
      :aria-pressed="worn.has(f.id)"
      :disabled="game.busy || !owned.has(f.id)"
      @click="toggle(f)"
    >
      <ItemArt :id="f.id" />
      <span>{{ f.name }}</span>
      <small v-if="!owned.has(f.id)" class="muted">{{ how(f) }}</small>
    </button>
  </div>
</template>

<style scoped>
.familiar {
  min-height: 104px;
  border: 3px solid transparent;
  border-radius: 18px;
  background: var(--card);
  color: var(--text);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 800;
}
.familiar.on {
  border-color: var(--accent);
}
.locked {
  background: none;
  border: 2px dashed #6b64a8;
}
button.locked:disabled {
  cursor: default;
}
.locked svg {
  filter: grayscale(1);
  opacity: 0.45;
}
</style>
