<script setup lang="ts">
import { MediaType } from "api-contract";

const type = defineModel<MediaType>({ default: MediaType.BOOK });

const list = Object.values(MediaType);
</script>

<template>
  <fieldset>
    <legend>Type</legend>
    <label v-for="el in list" :for="el">
      <span :class="{ active: type === el }"> {{ el }} </span>
      <input type="radio" v-model="type" :value="el" :id="el" :checked="type === el" />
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
  border-radius: var(--space-6);
  background-color: var(--background-color-darker);
  color: var(--color-soft);

  &.active {
    background-color: var(--color-highlight-muted);
    color: var(--color-highlight-text);
  }
}

label:has(input:focus-visible) span {
  outline: 2px solid var(--color);
  outline-offset: -2px;
}
</style>
