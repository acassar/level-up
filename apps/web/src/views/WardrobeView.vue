<script setup lang="ts">
import { ALL_ITEMS, itemById, type Item } from '@levelup/shared'
import { computed } from 'vue'
import HeroArt from '@/components/HeroArt.vue'
import ItemArt from '@/components/ItemArt.vue'
import { useGame } from '@/stores/game'

const game = useGame()
const owned = computed(() => game.state?.me.items.flatMap((id) => itemById(id) ?? []) ?? [])
// Seuls les objets d'origine manquants ont une case vide.
const missing = computed(
  () => ALL_ITEMS.filter((i) => !i.variant).length - owned.value.filter((i) => !i.variant).length,
)
const worn = computed(() => new Set(game.state?.me.equipped))

function toggle(item: Item) {
  const equipped = game.state?.me.equipped ?? []
  const next = worn.value.has(item.id)
    ? equipped.filter((id) => id !== item.id)
    : [...equipped, item.id]
  void game.equip(next)
}
</script>

<template>
  <main v-if="game.state" class="page">
    <RouterLink to="/perso">Retour</RouterLink>
    <div>
      <p class="muted">{{ owned.length }} {{ owned.length > 1 ? 'objets' : 'objet' }}</p>
      <h1>Ta garde-robe</h1>
    </div>
    <div class="center">
      <HeroArt :color="game.state.me.color" :equipped="game.state.me.equipped" :size="150" />
    </div>
    <p class="muted">Touche un objet pour le porter ou le ranger.</p>
    <div class="grid">
      <button
        v-for="item in owned"
        :key="item.id"
        type="button"
        class="slot"
        :class="{ on: worn.has(item.id) }"
        :aria-pressed="worn.has(item.id)"
        :disabled="game.busy"
        @click="toggle(item)"
      >
        <ItemArt :id="item.id" />
        {{ item.name }}
      </button>
      <div v-for="n in missing" :key="n" class="slot locked" aria-hidden="true">?</div>
    </div>
  </main>
</template>

<style scoped>
.slot {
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
.slot.on {
  border-color: var(--accent);
}
.locked {
  background: none;
  border: 2px dashed #6b64a8;
  color: var(--muted);
  font-size: 24px;
}
</style>
