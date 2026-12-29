<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { session } from '@/api'
import { useGame } from '@/stores/game'

const game = useGame()
const router = useRouter()
const token = String(useRoute().params.token)
const replaces = session.token !== null && session.token !== token

async function recover() {
  if (await game.recover(token)) await router.replace('/')
}
</script>

<template>
  <main class="page center">
    <h1>Retrouver ton compte</h1>
    <p v-if="replaces">
      Un autre compte est ouvert sur cet appareil. Garde son lien (Réglages) avant de continuer.
    </p>
    <button type="button" class="cta" @click="recover">Ouvrir ce compte</button>
    <RouterLink to="/">Annuler</RouterLink>
  </main>
</template>
