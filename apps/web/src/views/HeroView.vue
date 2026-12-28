<script setup lang="ts">
import { XP_PER_LEVEL } from '@levelup/shared'
import HeroArt from '@/components/HeroArt.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import { useGame } from '@/stores/game'

const game = useGame()
</script>

<template>
  <main v-if="game.state" class="page">
    <div>
      <p class="muted">Ton perso</p>
      <h1>Niveau {{ game.state.me.level }}</h1>
    </div>
    <div class="card center">
      <HeroArt :color="game.state.me.color" :equipped="game.state.me.equipped" :size="200" />
      <ProgressBar
        class="wide"
        :value="game.state.me.xp % XP_PER_LEVEL"
        :max="XP_PER_LEVEL"
        label="XP"
      />
      <p class="muted">
        {{ game.state.me.xp % XP_PER_LEVEL }} / {{ XP_PER_LEVEL }} XP avant le niveau
        {{ game.state.me.level + 1 }}
      </p>
    </div>
    <RouterLink v-if="game.state.me.chests" class="cta" to="/malle">
      Ouvrir une malle ({{ game.state.me.chests }})
    </RouterLink>
    <RouterLink class="second" to="/garde-robe">Garde-robe</RouterLink>
    <RouterLink class="second" to="/reglages">Réglages</RouterLink>
    <p class="muted center">Les objets changent ton allure, pas tes dégâts.</p>
  </main>
</template>

<style scoped>
.wide {
  align-self: stretch;
}
</style>
