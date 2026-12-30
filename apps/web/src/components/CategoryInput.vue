<script setup lang="ts">
import type { MediaCategory } from "./MediaForm.vue";

const category = defineModel<MediaCategory>({ default: "book" });

const list: Array<MediaCategory> = ["book", "comic", "game", "movie", "series"];
</script>

<template>
  <fieldset>
    <legend>Category</legend>
    <label v-for="el in list" :for="el">
      <span :class="{ active: category === el }"> {{ el }} </span>
      <input type="radio" v-model="category" :value="el" :id="el" :checked="category === el" />
    </label>
  </fieldset>
</template>

<style scoped>
fieldset {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(4rem, 1fr));
  gap: var(--space-2);
}

label {
  cursor: pointer;
  flex: 1;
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

legend {
  font-variant: small-caps;
  text-transform: lowercase;
  font-weight: 600;
}

span {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 var(--space-5);
  font-weight: 550;
  height: var(--input-height);
  /* border: var(--border); */
  border-radius: var(--space-6);
  background-color: var(--background-color-darker);
  color: var(--color-soft);

  &.active {
    background-color: var(--color-highlight-muted);
    color: var(--color-highlight-text);
  }
}

label:has(input:focus-visible) span {
  outline: 2px solid royalblue;
  outline-offset: -2px;
}
</style>
