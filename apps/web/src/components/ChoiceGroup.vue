<script setup lang="ts" generic="T extends string | number | boolean">
defineProps<{ label: string; options: { value: T; label: string }[] }>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <fieldset class="choices">
    <legend>{{ label }}</legend>
    <div>
      <button
        v-for="option in options"
        :key="String(option.value)"
        type="button"
        :class="{ on: model === option.value }"
        :aria-pressed="model === option.value"
        @click="model = option.value"
      >
        {{ option.label }}
      </button>
    </div>
  </fieldset>
</template>

<style scoped>
fieldset {
  border: 0;
  margin: 0;
  padding: 0;
}
legend {
  font-weight: 800;
  font-size: 14px;
  margin-bottom: 6px;
}
div {
  display: flex;
  gap: 8px;
}
button {
  flex: 1;
  min-height: 48px;
  border: 0;
  border-radius: 14px;
  background: var(--raised);
  color: var(--text);
  font-weight: 800;
}
button.on {
  background: var(--accent);
  color: var(--ink);
}
</style>
