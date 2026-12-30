<script setup lang="ts">
import { computed, ref } from "vue";
import { useQuery } from "@pinia/colada";
import { useRoute } from "vue-router";
import { getMedia } from "@/services/wiki.service";
import type { WikipediaPageSummary } from "api-contract";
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

// todo :: check if existing in library
// if yes flag as lib else flag as new
const { data, error, isLoading } = useQuery<WikipediaPageSummary>({
  key: () => ["media", title.value ?? ""],
  enabled: hasValidRoute,
  refetchOnWindowFocus: false,
  query: ({ signal }) => getMedia(title.value ?? "", signal),
});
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
    <!-- <MediaForm v-else :data="{ type: data.mediaType }" @cancel="edit = true" /> -->
    <!-- </Transition> -->
    <!-- todo :: later show compact info if media in collection, else form -->
    <MediaForm :data="{ type: data.mediaType }" @cancel="edit = false" />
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
