<script setup lang="ts">
import type { MediaStatus } from "./MediaForm.vue";

const status = defineModel<MediaStatus>({ default: "completed" });

const list: Array<MediaStatus> = ["completed", "dropped", "ongoing", "paused", "planning"];
</script>

<template>
  <fieldset>
    <legend>Status</legend>
    <label v-for="el in list" :for="el">
      <span
        :class="{ active: status === el }"
        :style="{
          '--bg-active': 'var(--status-' + el + ')',
          '--color-active': 'var(--status-' + el + '-text)',
        }"
      >
        {{ el }}
      </span>
      <input type="radio" v-model="status" :value="el" :id="el" :checked="status === el" />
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

input
/* legend  */ {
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
    background-color: var(--bg-active);
    color: var(--color-active);
    /* color: var(--color); */
  }
}

label:has(input:focus-visible) span {
  outline: 2px solid var(--color);
  outline-offset: -2px;
}
</style>
