<script setup lang="ts">
import { bossOf, COLORS, parisDay, monthOf } from '@levelup/shared'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BossArt from '@/components/BossArt.vue'
import ChoiceGroup from '@/components/ChoiceGroup.vue'
import HeroArt from '@/components/HeroArt.vue'
import { useGame } from '@/stores/game'

const game = useGame()
const router = useRouter()
const route = useRoute()
const code = typeof route.query.code === 'string' ? route.query.code : ''
const boss = bossOf(monthOf(parisDay(new Date())))

const name = ref('')
const color = ref<string>(COLORS[0])
const duo = ref(code !== '')
const colors = [
  { value: COLORS[0] as string, label: 'Orange' },
  { value: COLORS[1] as string, label: 'Bleu' },
  { value: COLORS[2] as string, label: 'Violet' },
]

async function submit() {
  // Un compte existe déjà sur l'appareil : on ne le remplace pas.
  if (!game.hasSession() && !(await game.register(name.value, color.value))) return
  if (duo.value) await router.push({ path: '/duo', query: code ? { code } : {} })
  else await router.push('/coffres')
}
</script>

<template>
  <main class="page">
    <div class="center">
      <div>
        <HeroArt :color="color" :size="90" />
        <BossArt :name="boss.name" :color="boss.color" :size="100" />
      </div>
      <h1>Level up</h1>
      <p>Chaque mois, un boss. Tes objectifs sont tes armes.</p>
    </div>
    <form class="form" @submit.prevent="submit">
      <label class="field">
        Ton prénom
        <input v-model.trim="name" required maxlength="30" autocomplete="given-name" />
      </label>
      <ChoiceGroup v-model="color" label="Ta couleur" :options="colors" />
      <ChoiceGroup
        v-model="duo"
        label="Tu joues"
        :options="[
          { value: false, label: 'En solo' },
          { value: true, label: 'En duo' },
        ]"
      />
      <button type="submit" class="cta" :disabled="game.busy">Créer mon perso</button>
      <p class="muted">
        Tu as déjà un compte ? Ouvre ton lien personnel (dans Réglages, sur ton autre appareil).
      </p>
    </form>
  </main>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
h1 {
  font-size: 40px;
  color: var(--accent);
}
</style>
