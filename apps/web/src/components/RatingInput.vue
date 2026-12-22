<script setup lang="ts">
const rating = defineModel<number>({ default: 0 });
</script>

<template>
  <div>
    <label v-for="el in 10" :for="'input-' + el">
      <span :class="{ active: rating >= el }"> {{ el }} </span>
      <input
        type="radio"
        v-model="rating"
        :value="el"
        :id="'input-' + el"
        :checked="rating === el"
      />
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
</style>
