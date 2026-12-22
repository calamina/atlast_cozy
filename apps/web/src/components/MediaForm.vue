<script setup lang="ts">
import { ref } from "vue";
import TagInput from "./TagInput.vue";
import FavoriteInput from "./FavoriteInput.vue";
import StatusInput from "./StatusInput.vue";
import CategoryInput from "./CategoryInput.vue";
import RatingInput from "./RatingInput.vue";

const { data } = defineProps<{
  data: null;
}>();

export type MediaStatus = "completed" | "planning" | "ongoing" | "dropped" | "paused";
export type MediaCategory = "movie" | "series" | "book" | "comic" | "game";

interface MediaForm {
  favorite: boolean;
  status: MediaStatus | undefined;
  category: MediaCategory | undefined;
  rating: number;
  tags: Array<string>;
}

// todo : add factory function taking props, call when creating ref

const values = () => {
  // oxlint-disable-next-line no-console
  console.debug(data);
};

const form = ref<MediaForm>({
  favorite: false,
  status: undefined,
  category: undefined,
  rating: 0,
  tags: [],
});

function updateMedia() {
  // todo : split add / update
  // todo : probably send to parent so we send the wikidata alongside
  // oxlint-disable-next-line no-console
  console.debug("updated!");
}
</script>

<template>
  <form @submit.prevent="updateMedia">
    <FavoriteInput v-model="form.favorite" />
    <StatusInput v-model="form.status" />
    <CategoryInput v-model="form.category" />
    <RatingInput v-model="form.rating" />
    <TagInput label="Tags" />
    <!-- <ActionsInput /> -->
  </form>
</template>

<style scoped>
form {
  display: flex;
  flex-flow: column;
  gap: var(--space-3);
}
</style>
