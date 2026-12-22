<script setup lang="ts">
import type { MediaStatus } from "./MediaForm.vue";

const status = defineModel<MediaStatus>({ default: "completed" });

const list: Array<MediaStatus> = ["completed", "dropped", "ongoing", "paused", "planning"];
</script>

<template>
  <div>
    <label v-for="el in list" :for="el">
      <span
        :class="{ active: status === el }"
        :style="{ '--bg-active': 'var(--status-' + el + ')' }"
      >
        {{ el }}
      </span>
      <input type="radio" v-model="status" :value="el" :id="el" :checked="status === el" />
    </label>
  </div>
</template>

<style scoped>
div {
  display: flex;
  flex-flow: row wrap;
  gap: var(--space-2);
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

span {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 var(--space-5);
  height: var(--input-height);
  border: var(--border);
  border-radius: var(--space-6);
  background-color: var(--color-white);

  &.active {
    background-color: var(--bg-active);
  }
}

label:has(input:focus-visible) span {
  outline: 2px solid royalblue;
  outline-offset: -2px;
}
</style>
