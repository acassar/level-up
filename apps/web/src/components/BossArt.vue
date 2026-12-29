<script setup lang="ts">
defineProps<{ name: string; color: string; size?: number; defeated?: boolean }>()
</script>

<template>
  <svg
    :width="size ?? 112"
    :height="size ?? 112"
    viewBox="0 0 132 132"
    role="img"
    :aria-label="name"
  >
    <path d="M30 34L18 8l30 16M102 34l12-26-30 16" fill="#ffd166" />
    <path
      d="M14 112c0-60 18-92 52-92s52 32 52 92c-9 8-17-4-26 2s-17 8-26 0-17-6-26 0-17 2-26-2z"
      :fill="color"
    />
    <path
      v-if="defeated"
      d="M42 52l14 14M56 52L42 66M76 52l14 14M90 52L76 66M50 90q17-10 34 0"
      fill="none"
      stroke="#16132b"
      stroke-width="5"
      stroke-linecap="round"
    />
    <template v-else>
      <circle cx="50" cy="60" r="11" fill="#fff" />
      <circle cx="84" cy="60" r="11" fill="#fff" />
      <circle cx="52" cy="63" r="5" fill="#16132b" />
      <circle cx="82" cy="63" r="5" fill="#16132b" />
      <path
        d="M38 50h24M72 50h24M50 88q17 10 34 0"
        fill="none"
        stroke="#16132b"
        stroke-width="5"
        stroke-linecap="round"
      />
    </template>
  </svg>
</template>
