<script setup lang="ts">
import { useId } from "vue";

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
const inputId = useId();
</script>

<template>
  <div>
    <label :for="inputId"> {{ label }} </label>
    <input :id="inputId" v-model="model" :type="type" :required="required" />
  </div>
</template>

<style scoped>
div {
  display: flex;
  flex-flow: column;
  gap: var(--space-1);
}

label {
  height: 100%;
  font-variant: small-caps;
  text-transform: lowercase;
  font-weight: 600;
}

input {
  padding: var(--padding-input);
  height: var(--input-height);
  border: none;
  box-shadow: none;
  background-color: var(--background-color-darker);
  border-radius: var(--space-6);
  outline-offset: -4px;
}
</style>
