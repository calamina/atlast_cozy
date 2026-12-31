<script setup lang="ts">
const note = defineModel<string>({ default: () => "" });

// todo :: debounce
const maxlength = 3000;
const cleanInput = () => (note.value = note.value.trim());
</script>

<template>
  <fieldset>
    <label for="note">
      Note
      <span v-if="note">&#x00B7; {{ maxlength }} letters max</span>
    </label>
    <textarea
      id="note"
      v-model="note"
      rows="1"
      spellcheck="false"
      @blur="cleanInput"
      :maxlength="maxlength"
    ></textarea>
  </fieldset>
</template>

<style scoped>
fieldset {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

label {
  font-variant: small-caps;
  text-transform: lowercase;
  font-weight: 600;

  span {
    font-variant: normal;
    text-transform: none;
    font-size: 0.9rem;
    opacity: 0.6;
  }
}

textarea {
  resize: none;
  field-sizing: content;
  inline-size: 100%;
  min-height: var(--input-height);
  padding: var(--space-6);
  border: none;
  background-color: var(--background-color-darker);
  border-radius: var(--space-6);
  outline: none;

  &:focus {
    outline: 2px solid var(--color);
    outline-offset: -2px;
  }
}
</style>
