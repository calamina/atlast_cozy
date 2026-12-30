<script setup lang="ts">
import { computed, ref } from "vue";
import TagInput from "./TagInput.vue";
import FavoriteInput from "./FavoriteInput.vue";
import StatusInput from "./StatusInput.vue";
import RatingInput from "./RatingInput.vue";
import type { MediaType } from "api-contract";
import NoteInput from "./NoteInput.vue";
// import CategoryInput from "./CategoryInput.vue";

const { data } = defineProps<{
  data: { type: MediaType | undefined };
}>();

const emit = defineEmits(["cancel"]);

export type MediaStatus = "completed" | "planning" | "ongoing" | "dropped" | "paused";
export type MediaCategory = "movie" | "series" | "book" | "comic" | "game";

interface MediaForm {
  favorite: boolean;
  status: MediaStatus | undefined;
  category: MediaCategory | undefined;
  rating: number | undefined;
  tags: Array<string>;
  note: string | undefined;
}

// todo : add factory function taking props, call when creating ref

// todo :: check dirty if existing in library
// todo :: add /edit depending on prop probably

const values = () => {
  // oxlint-disable-next-line no-console
  console.debug(data);
};

const form = ref<MediaForm>({
  favorite: false,
  status: "completed",
  category: data.type,
  rating: undefined,
  tags: [],
  note: undefined,
});

const isRatingDisabled = computed(() => form.value.status === "planning");

function updateMedia() {
  // todo : split add / update
  // todo : probably send to parent so we send the wikidata alongside
  // oxlint-disable-next-line no-console
  console.debug("updated!");
}
</script>

<template>
  <form @submit.prevent="updateMedia">
    <StatusInput v-model="form.status" />
    <div>
      <RatingInput v-model="form.rating" :disabled="isRatingDisabled" />
      <FavoriteInput v-model="form.favorite" />
    </div>
    <TagInput label="Tags" v-model="form.tags" />
    <NoteInput v-model="form.note" />
    <div class="actions">
      <!-- on edit, disable / hide save if not dirty -->
      <!-- on edit, show cancel -->
      <!-- <button type="button" @click="$emit('cancel')">Cancel</button> -->
      <button type="submit">Add to collection</button>
    </div>
  </form>
</template>

<style scoped>
form {
  display: flex;
  flex-flow: column;
  gap: var(--space-6);
}

div {
  display: flex;
  align-items: end;
  justify-content: space-between;
}

.actions {
  display: flex;
  flex-flow: row wrap;
  gap: var(--space-2);
}

button {
  margin-top: var(--space-3);
  height: var(--input-height);
  border: none;
  border-radius: var(--border-radius);
  cursor: pointer;
  font-variant: small-caps;
  font-weight: 600;
  text-transform: lowercase;

  &[type="submit"] {
    background-color: var(--color-highlight-muted);
    color: var(--color-highlight-text);
    flex: 1;
  }
  &[type="button"] {
    background-color: var(--background-color-darker);
    color: var(--color-soft);
    padding: 0 var(--space-6);
  }
}
</style>
