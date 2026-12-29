<script setup lang="ts">
import { baseId } from '@levelup/shared'
import { computed } from 'vue'
import { COMPANIONS, OUTFITS } from '@/art/items'

const props = withDefaults(
  defineProps<{ color: string; equipped?: string[]; size?: number; label?: string }>(),
  { equipped: () => [], size: 96, label: 'Personnage' },
)

// Les dessins sont des constantes du code : rien ici ne vient d'une saisie.
const layers = computed(() => {
  // Une version or ou étoile reprend le dessin d'origine, teinté.
  const tint = (id: string, svg: string) =>
    id === baseId(id) ? svg : `<g class="${id.split('~')[1]}">${svg}</g>`
  const worn = props.equipped.flatMap((id) => {
    const outfit = OUTFITS[baseId(id)]
    return outfit ? [{ ...outfit, svg: tint(id, outfit.svg) }] : []
  })
  const pet = props.equipped.find((id) => COMPANIONS[baseId(id)])
  return {
    behind: worn
      .filter((o) => o.behind)
      .map((o) => o.svg)
      .join(''),
    front: worn
      .filter((o) => !o.behind)
      .map((o) => o.svg)
      .join(''),
    companion: pet && tint(pet, COMPANIONS[baseId(pet)]!),
  }
})
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 100 112" role="img" :aria-label="label">
    <g v-html="layers.behind" />
    <path d="M40 98v11M60 98v11" :stroke="color" stroke-width="9" stroke-linecap="round" />
    <rect x="30" y="58" width="40" height="42" rx="16" :fill="color" />
    <circle cx="50" cy="42" r="23" fill="#ffe0c2" />
    <circle cx="42" cy="44" r="3.5" fill="#16132b" />
    <circle cx="58" cy="44" r="3.5" fill="#16132b" />
    <path
      d="M43 53q7 6 14 0"
      fill="none"
      stroke="#16132b"
      stroke-width="3"
      stroke-linecap="round"
    />
    <g v-html="layers.front" />
    <g v-if="layers.companion" transform="translate(68 78) scale(.5)" v-html="layers.companion" />
  </svg>
</template>
