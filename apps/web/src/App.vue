<script setup lang="ts">
import { computed, onMounted, onUnmounted, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { DEFAULT_PALETTE, THEMES } from '@/art/items'
import HitOverlay from '@/components/HitOverlay.vue'
import { useGame } from '@/stores/game'

const game = useGame()
const route = useRoute()

const nav = [
  { to: '/', label: 'Aujourd’hui', also: '/duo' },
  { to: '/quetes', label: 'Quêtes' },
  { to: '/perso', label: 'Perso' },
  { to: '/trophees', label: 'Trophées' },
]
const showNav = computed(() => !['/bienvenue', '/malle'].includes(route.path) && !!game.state)

watchEffect(() => {
  const theme = game.state?.me.equipped.map((id) => THEMES[id]).find(Boolean) ?? DEFAULT_PALETTE
  for (const [key, value] of Object.entries(theme)) {
    document.documentElement.style.setProperty(`--${key}`, value)
  }
})

/** Le duo avance de son côté, et le jour peut changer pendant que l'app dort. */
function refresh() {
  if (document.visibilityState === 'visible' && game.hasSession() && !game.busy) void game.load()
}
let timer: ReturnType<typeof setInterval>
onMounted(() => {
  refresh()
  document.addEventListener('visibilitychange', refresh)
  timer = setInterval(refresh, 60_000)
})
onUnmounted(() => {
  document.removeEventListener('visibilitychange', refresh)
  clearInterval(timer)
})
</script>

<template>
  <RouterView />
  <p v-if="game.error" class="toast" role="alert">
    {{ game.error }}
    <button type="button" aria-label="Fermer" @click="game.error = ''">✕</button>
  </p>
  <HitOverlay />
  <nav v-if="showNav" aria-label="Menu">
    <RouterLink
      v-for="item in nav"
      :key="item.to"
      :to="item.to"
      active-class=""
      exact-active-class="on"
      :class="{ on: route.path === item.also }"
      :aria-current="route.path === item.also ? 'page' : undefined"
    >
      {{ item.label }}
    </RouterLink>
  </nav>
</template>

<style scoped>
nav {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  display: flex;
  gap: 4px;
  background: var(--nav);
  padding: 8px 8px calc(12px + env(safe-area-inset-bottom));
}
nav a {
  flex: 1;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
  color: var(--muted);
}
nav a.on {
  background: var(--accent);
  color: var(--ink);
}
.toast {
  position: fixed;
  left: 50%;
  bottom: 86px;
  transform: translateX(-50%);
  width: min(440px, calc(100% - 24px));
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 6px 8px 6px 14px;
  border-radius: 14px;
  background: #ff8a65;
  color: #16132b;
  font-weight: 800;
  z-index: 20;
}
.toast button {
  width: 44px;
  height: 44px;
  border: 0;
  background: none;
  color: inherit;
}
</style>
