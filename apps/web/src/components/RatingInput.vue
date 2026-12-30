<script setup lang="ts">
import IconRating from "./icons/IconRating.vue";

const rating = defineModel<number | undefined>({ default: undefined });

const toggleRating = (value: number) => {
  rating.value = rating.value === value ? undefined : value;
};
</script>

<template>
  <fieldset>
    <legend>Rating<span class="info" v-if="rating"> (click again to unset)</span></legend>
    <button
      v-for="el in 10"
      :key="el"
      type="button"
      :aria-label="`Rate ${el} out of 10`"
      :aria-pressed="rating === el"
      :title="rating === el ? 'Clear rating' : undefined"
      @click="toggleRating(el)"
    >
      <IconRating
        aria-hidden="true"
        class="rate"
        :class="{ active: rating !== undefined && rating >= el }"
      />
    </button>
    <span class="rating" aria-live="polite">
      {{ `${rating ?? "-"} / 10` }}
    </span>
  </fieldset>
</template>

<style scoped>
fieldset {
  display: flex;
  flex-flow: row wrap;
  gap: var(--space-2);
}

legend {
  font-variant: small-caps;
  text-transform: lowercase;
  font-weight: 600;

  span {
    font-variant: normal;
    font-size: 0.9rem;
    opacity: 0.6;
  }
}

button {
  cursor: pointer;
  width: var(--input-height);
  height: var(--input-height);
  padding: var(--space-2);
  border: none;
  border-radius: 50%;
  background-color: var(--background-color-darker);

  &:focus-visible {
    outline: 2px solid var(--color);
    outline-offset: -2px;
  }
}

.rating {
  background-color: var(--background-color-darker);
  width: fit-content;
  display: flex;
  align-items: center;
  padding: var(--space-2) var(--space-4);
  border-radius: 1.75rem;
  color: var(--color-soft);
  font-weight: 600;
}

button:has(.active) {
  background-color: var(--rating-background);
}

.rate:deep(path),
.rate:deep(circle) {
  color: var(--color-soft);
}

.active:deep(path),
.active:deep(circle) {
  color: var(--rating-color);
}
</style>
