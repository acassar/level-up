<script setup lang="ts">
import { ref } from 'vue'
import { useGame } from '@/stores/game'

const game = useGame()
const copied = ref(false)

async function copy() {
  await navigator.clipboard.writeText(`${location.origin}/moi/${game.state?.me.token}`)
  copied.value = true
}
async function leave() {
  if (confirm('Quitter le duo ? Tes quêtes te suivent, les quêtes communes restent.')) {
    await game.leave()
  }
}
</script>

<template>
  <main v-if="game.state" class="page">
    <RouterLink to="/perso">Retour</RouterLink>
    <h1>Réglages</h1>

    <h2>Pause</h2>
    <div class="card row">
      <span>
        <strong>Mode vacances</strong><br />
        <small class="muted">Ni le boss ni ta série ne te pénalisent pendant la pause.</small>
      </span>
      <button
        type="button"
        class="second"
        :aria-pressed="game.state.me.onVacation"
        :disabled="game.busy"
        @click="game.vacation(!game.state.me.onVacation)"
      >
        {{ game.state.me.onVacation ? 'Reprendre' : 'Activer' }}
      </button>
    </div>

    <h2>Ton compte</h2>
    <div class="card row">
      <span>
        <strong>Mon lien personnel</strong><br />
        <small class="muted">Il ouvre ton compte sur un autre appareil. Garde-le pour toi.</small>
      </span>
      <button type="button" class="second" @click="copy">{{ copied ? 'Copié' : 'Copier' }}</button>
    </div>

    <template v-if="game.state.partner">
      <h2>Duo</h2>
      <div class="card row">
        <span
          ><strong>Tu joues avec {{ game.state.partner.name }}</strong></span
        >
        <button type="button" class="second" :disabled="game.busy" @click="leave">Quitter</button>
      </div>
    </template>
  </main>
</template>
