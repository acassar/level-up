<script setup lang="ts">
import { HERO_CURVE, progressOf } from '@levelup/shared'
import { computed } from 'vue'
import HeroArt from '@/components/HeroArt.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import FamiliarList from '@/components/FamiliarList.vue'
import SkillList from '@/components/SkillList.vue'
import { percent } from '@/format'
import { useGame } from '@/stores/game'

const game = useGame()
const mine = computed(
  () => game.state?.season.shares.find((s) => s.playerId === game.state?.me.id)?.progress ?? null,
)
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
        :value="progressOf(HERO_CURVE, game.state.me.xp).into"
        :max="progressOf(HERO_CURVE, game.state.me.xp).need"
        label="XP"
      />
      <p class="muted">
        {{ progressOf(HERO_CURVE, game.state.me.xp).into }} /
        {{ progressOf(HERO_CURVE, game.state.me.xp).need }} XP avant le niveau
        {{ game.state.me.level + 1 }}
      </p>
    </div>
    <RouterLink v-if="game.state.me.chests" class="cta" to="/malle">
      Ouvrir une malle ({{ game.state.me.chests }})
    </RouterLink>
    <h2>Tes métiers</h2>
    <p v-if="mine !== null" class="muted">
      Ce mois-ci, tu as fait {{ percent(mine) }} % de ta part.
    </p>
    <SkillList :xp="game.state.me.skills" />
    <FamiliarList />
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
