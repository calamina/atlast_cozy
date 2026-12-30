<script setup lang="ts">
import IconFavorite from "./icons/IconFavorite.vue";
import IconFavoriteFull from "./icons/IconFavoriteFull.vue";

const favorite = defineModel<boolean>({ default: false });
</script>

<template>
  <label class="switch">
    <input type="checkbox" v-model="favorite" />
    <IconFavoriteFull class="love" v-if="favorite" />
    <IconFavorite class="loveless" v-else />
  </label>
</template>

<style scoped>
label {
  width: var(--input-height);
  height: var(--input-height);
  padding: var(--space-2);
  border-radius: 50%;
  cursor: pointer;
  background-color: var(--background-color-darker);

  &:has(input:focus-visible) {
    outline: 2px solid var(--color);
    outline-offset: -2px;
  }
}

input {
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
}

.loveless :deep(path) {
  color: var(--color-soft);
}

label:has(.love) {
  background-color: var(--favorite-background);
}

.love :deep(path) {
  color: var(--favorite);
}
</style>
