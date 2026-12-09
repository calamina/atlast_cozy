<script setup lang="ts">
const {
  label,
  type = "text",
  required = true,
} = defineProps<{
  label: string;
  type?: string;
  required?: boolean;
}>();

const model = defineModel<string>();
</script>

<template>
  <label>
    <span> {{ label }} </span>
    <input v-model="model" :type="type" :required="required" />
  </label>
</template>

<style scoped>
label {
  display: flex;
  display: grid;
  grid-template-columns: 8rem 1fr;
  align-items: center;
  justify-content: center;
  /* flex-flow: column; */
}

span {
  display: flex;
  align-items: center;
  justify-content: center;
  /* font-size: var(--font-small); */
  padding: var(--padding-input);
  text-align: center;
  border: var(--border);
  border-right: none;
  font-weight: 460;
  height: 100%;
  border-top-left-radius: var(--space-6);
  border-bottom-left-radius: var(--space-6);
}

input {
  padding: var(--padding-input);
  border: var(--border);
  box-shadow: none;
  background-color: var(--color-white);
  border-top-right-radius: var(--space-6);
  border-bottom-right-radius: var(--space-6);
  outline-offset: -4px;

  /* &:user-invalid {
    outline: 2px solid var(--color-highlight);
  } */
}
</style>
