<script setup lang="ts">
import { computed, ref } from "vue";
import { useQuery } from "@pinia/colada";
import { useRoute } from "vue-router";
import { getMedia } from "@/services/wiki.service";
import { addMedia } from "@/services/media.service";
import type { MediaForm as MediaFormValues, WikipediaPageSummary } from "api-contract";
import MediaForm from "@/components/MediaForm.vue";
import MediaInfo from "../components/MediaInfo.vue";
// import MediaAdd from "@/components/MediaAdd.vue";

const route = useRoute();
const routeTitle = computed(() =>
  typeof route.params.title === "string" ? route.params.title : undefined,
);
const title = computed(() => routeTitle.value?.replaceAll("_", " "));
const hasValidRoute = computed(() => !!title.value);
const edit = ref(false);
const isSubmitting = ref(false);
const isAdded = ref(false);
const submissionError = ref<string>();

// todo :: check if existing in library
// if yes flag as lib else flag as new
const { data, error, isLoading } = useQuery<WikipediaPageSummary>({
  key: () => ["media", title.value ?? ""],
  enabled: hasValidRoute,
  refetchOnWindowFocus: false,
  query: ({ signal }) => getMedia(title.value ?? "", signal),
});

async function handleSubmit(userData: MediaFormValues) {
  const media = data.value;
  if (!media || isSubmitting.value || isAdded.value) {
    return;
  }

  isSubmitting.value = true;
  submissionError.value = undefined;

  try {
    await addMedia(media.pageid, userData);
    isAdded.value = true;
  } catch (error) {
    submissionError.value =
      error instanceof Error ? error.message : "Failed to add media to your collection.";
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <p v-if="!hasValidRoute" role="alert">Invalid media title.</p>
  <p v-else-if="isLoading">Loading media...</p>
  <p v-else-if="error" role="alert">{{ error.message }}</p>
  <article v-else-if="data">
    <MediaInfo :data="data" />
    <!-- <Transition mode="out-in"> -->
    <!-- <MediaAdd v-if="edit" @click="edit = false" /> -->
    <!-- todo :: flag or computed for edit cancel, edit is wrong for canceling media updates -->
    <!-- <MediaForm v-else :data="{ type: data.type }" @cancel="edit = true" /> -->
    <!-- </Transition> -->
    <!-- todo :: later show compact info if media in collection, else form -->
    <MediaForm
      v-if="!isAdded"
      :data="{ type: data.type }"
      :submitting="isSubmitting"
      @submit="handleSubmit"
      @cancel="edit = false"
    />
    <!-- Handle error && Added -->
    <p v-else role="status">Added to your collection.</p>
    <p v-if="submissionError" role="alert">{{ submissionError }}</p>
  </article>
</template>

<style scoped>
article {
  display: flex;
  display: grid;
  justify-content: start;
  gap: var(--space-8);
  padding: var(--space-7) 0;
}

/* .v-enter-active {
  transition:
    opacity 100ms ease-out,
    transform 100ms ease-out;
}

.v-leave-active {
  transition:
    opacity 60ms ease-out,
    transform 60ms ease-out;
}

.v-enter-from {
  opacity: 0.4;
  transform: translateY(0.1rem);
}

.v-leave-to {
  opacity: 0;
  transform: translateY(-0.2rem);
} */
</style>
