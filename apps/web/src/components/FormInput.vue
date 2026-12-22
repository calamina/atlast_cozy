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
  font-weight: 460;
  height: 100%;
  padding-left: var(--space-4);
}

input {
  padding: var(--padding-input);
  height: var(--input-height);
  border: var(--border);
  box-shadow: none;
  background-color: var(--color-white);
  border-radius: var(--space-6);
  outline-offset: -4px;
}
</style>
