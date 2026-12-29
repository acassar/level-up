<script setup lang="ts">
import { itemById } from '@levelup/shared'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import ItemArt from '@/components/ItemArt.vue'
import { useGame } from '@/stores/game'

const game = useGame()
const router = useRouter()
const chosen = ref('')
const offer = computed(() => game.state?.me.offer?.flatMap((id) => itemById(id) ?? []) ?? [])
const KIND = { outfit: 'Tenue', companion: 'Familier', theme: 'Thème' }

watch(
  () => game.state?.me,
  (me) => {
    if (me && me.chests > 0 && !me.offer && !game.busy) void game.openChest()
  },
  { immediate: true },
)

async function keep() {
  if (await game.pick(chosen.value)) await router.push('/perso')
}
</script>

<template>
  <main v-if="game.state" class="page">
    <RouterLink to="/perso">Plus tard</RouterLink>
    <template v-if="offer.length">
      <div class="center">
        <h1>Ta malle s’ouvre</h1>
        <p>
          {{ offer.length > 1 ? 'Tirés au hasard. Gardes-en un.' : 'Il ne restait que celui-ci.' }}
        </p>
      </div>
      <button
        v-for="item in offer"
        :key="item.id"
        type="button"
        class="card item"
        :class="{ on: chosen === item.id }"
        :aria-pressed="chosen === item.id"
        @click="chosen = item.id"
      >
        <ItemArt :id="item.id" :size="72" />
        <span
          ><strong>{{ item.name }}</strong
          ><br /><small class="muted">{{ KIND[item.kind] }}</small></span
        >
      </button>
      <p v-if="offer.length > 1" class="muted center">
        Les autres pourront revenir. Jamais de doublon, jamais payant.
      </p>
      <button type="button" class="cta" :disabled="!chosen || game.busy" @click="keep">
        {{ chosen ? 'Garder cet objet' : 'Choisis un objet' }}
      </button>
    </template>
    <p v-else class="center">Pas de malle à ouvrir pour l’instant.</p>
  </main>
</template>

<style scoped>
h1 {
  color: var(--accent);
}
.item {
  display: flex;
  align-items: center;
  gap: 16px;
  border: 3px solid transparent;
  color: var(--text);
  text-align: left;
}
.item.on {
  border-color: var(--accent);
}
</style>
