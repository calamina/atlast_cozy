<script setup lang="ts">
import { computed, ref } from "vue";
import TagInput from "./TagInput.vue";
import FavoriteInput from "./FavoriteInput.vue";
import StatusInput from "./StatusInput.vue";
import RatingInput from "./RatingInput.vue";
import { MediaStatus } from "api-contract";
import NoteInput from "./NoteInput.vue";
import type { MediaType, MediaUserData } from "api-contract";
import TypeInput from "./TypeInput.vue";
// import CategoryInput from "./CategoryInput.vue";

const { data, submitting = false } = defineProps<{
  data: { type: MediaType | undefined };
  submitting?: boolean;
}>();

const emit = defineEmits<{
  (event: "submit", data: MediaUserData): void;
  (event: "cancel"): void;
}>();

// todo : add factory function taking props, call when creating ref

// todo :: check dirty if existing in library
// todo :: add /edit depending on prop probably

// const values = () => {
//   console.debug(data);
// };

const form = ref<MediaUserData>({
  favorite: false,
  status: MediaStatus.COMPLETED,
  type: data.type,
  rating: undefined,
  tags: [],
  note: undefined,
});

const isRatingDisabled = computed(() => form.value.status === MediaStatus.PLANNING);

function submitMedia() {
  emit("submit", {
    ...form.value,
    tags: [...form.value.tags],
  });
}
</script>

<template>
  <form @submit.prevent="submitMedia">
    <TypeInput v-model="form.type" />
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
      <button type="submit" :disabled="submitting">
        {{ submitting ? "Adding..." : "Add to collection" }}
      </button>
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

    &:disabled {
      cursor: wait;
      opacity: 0.5;
    }
  }
  &[type="button"] {
    background-color: var(--background-color-darker);
    color: var(--color-soft);
    padding: 0 var(--space-6);
  }
}
</style>
