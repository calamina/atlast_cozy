<script setup lang="ts">
import { onKeyStroke } from "@vueuse/core";
import { ref, useId } from "vue";

const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 20;
const tags = defineModel<Array<string>>({ default: () => [] });
const input = ref<HTMLInputElement | null>(null);
const inputId = useId();
const tagError = ref("");

function addTag() {
  const tag = input.value?.value.trim();
  if (!tag) {
    return;
  }

  const alreadyExists = tags.value.some(
    (existingTag) => existingTag.toLowerCase() === tag.toLowerCase(),
  );
  if (!alreadyExists && tags.value.length >= MAX_TAGS) {
    tagError.value = `You can add at most ${MAX_TAGS} tags.`;
    return;
  }

  if (!alreadyExists) {
    tags.value = [...tags.value, tag];
  }

  tagError.value = "";
  if (input.value) {
    input.value.value = "";
  }
}

function removeTag(index: number) {
  tags.value = tags.value.filter((_, tagIndex) => tagIndex !== index);
  tagError.value = "";
}

function handleFocusOut(event: FocusEvent) {
  const container = event.currentTarget as HTMLElement;
  if (!event.relatedTarget || !container.contains(event.relatedTarget as Node)) {
    addTag();
  }
}

onKeyStroke(
  (event) => {
    const canDelete = event.key === "Backspace" && !input.value?.value && tags.value.length;

    if (event.isComposing) {
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      addTag();
    } else if (canDelete) {
      removeTag(tags.value.length - 1);
    }
  },
  { target: input },
);
</script>

<template>
  <fieldset class="field">
    <label :for="inputId">
      <span>Tags </span>
      <span class="info">
        &#x00B7; <kbd>Enter</kbd> to add · {{ MAX_TAGS }} tags max, {{ MAX_TAG_LENGTH }} chars each
      </span>
    </label>
    <ul class="tags" @focusout="handleFocusOut">
      <li v-for="(tag, index) in tags" :key="`${tag}-${index}`">
        <span>{{ tag }}</span>
        <button type="button" :aria-label="`Remove ${tag}`" @click="removeTag(index)">
          &times;
        </button>
      </li>
      <li class="entry">
        <input
          :id="inputId"
          ref="input"
          type="text"
          :maxlength="MAX_TAG_LENGTH"
          @input="tagError = ''"
        />
      </li>
    </ul>
    <p v-if="tagError" role="alert">{{ tagError }}</p>
  </fieldset>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--space-2);
}

.field > label {
  font-weight: 460;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
  margin: 0;
  height: var(--input-height);
  padding: var(--space-2);
  /* border: var(--border); */
  /* background-color: var(--color-white); */
  background-color: var(--background-color-darker);
  border-radius: var(--space-6);
  list-style: none;

  &:has(input:focus-within) {
    outline: 2px solid var(--color);
    outline-offset: -2px;
  }
}

.tags li:not(.entry) {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--space-5);
  height: 100%;
  background-color: var(--background-color);
}

button {
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

label span:not(.info) {
  font-variant: small-caps;
  text-transform: lowercase;
  font-weight: 600;
}

.entry {
  flex: 1 1 8rem;
  height: 100%;
}

input {
  width: 100%;
  min-width: 8rem;
  padding: 0 var(--space-5);
  height: 100%;
  display: flex;
  border: 0;
  box-shadow: none;
  background-color: transparent;
  outline-offset: -4px;
  outline: none;
}

.tags:has(li:not(.entry)) input {
  padding: 0 var(--space-2);
}

.info {
  font-size: 0.9rem;
  opacity: 0.6;
}

kbd {
  font-weight: 600;
  /* border-radius: 0.25rem; */
  /* border: var(--border); */
  /* padding: 0 0.25rem 0.05rem; */
  /* flex-shrink: 0; */
}
</style>
