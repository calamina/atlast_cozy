<script setup lang="ts">
import { computed } from "vue";
import { useQuery } from "@pinia/colada";
import { useRoute } from "vue-router";
import { getMedia } from "@/services/wiki.service";
import type { WikipediaPageSummary } from "api-contract";
import MediaForm from "@/components/MediaForm.vue";

const route = useRoute();
const routeTitle = computed(() =>
  typeof route.params.title === "string" ? route.params.title : undefined,
);
const title = computed(() => routeTitle.value?.replaceAll("_", " "));
const hasValidRoute = computed(() => !!title.value);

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
    <img
      v-if="data.thumbnailUrl"
      :src="data.thumbnailUrl"
      :alt="`Illustration for ${data.title}`"
    />
    <div class="info">
      <h1>{{ data.title }}</h1>
      <p v-if="data.description" class="description">{{ data.description }}</p>
      <p class="extract">{{ data.extract }}</p>
      <a class="wikilink" v-if="data.url" :href="data.url" target="_blank" rel="noopener noreferrer"
        >Wikipedia</a
      >
    </div>
    <MediaForm :data="null" />
  </article>
</template>

<style scoped>
article {
  display: flex;
  display: grid;
  justify-content: start;
  gap: var(--space-2);
}

.info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-bottom: var(--space-6);
}

h1 {
  padding-top: var(--space-3);
  padding-bottom: var(--space-1);
  font-size: 1.6rem;
  font-weight: 650;
}

.description {
  font-style: italic;
  opacity: 0.6;
}

.extract {
  line-height: 1.6;
  padding: var(--space-5) 0;
  overflow-wrap: break-word;
  /* text-wrap: balance; */
}

img {
  width: auto;
  max-width: 100%;
  max-height: 22rem;
  object-fit: contain;
  border-radius: var(--space-2);
}

.wikilink::after {
  content: "\00A0\2197";
}
</style>
