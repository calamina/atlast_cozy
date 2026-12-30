<script setup lang="ts">
// import type { MediaType } from "api-contract";

defineProps<{
  data: {
    title: string;
    pageid: number;
    extract: string;
    url?: string | undefined;
    description?: string | undefined;
    thumbnailUrl?: string | undefined;
    // type?: MediaType | undefined;
  };
}>();
</script>

<template>
  <div class="info">
    <img
      v-if="data.thumbnailUrl"
      :src="data.thumbnailUrl"
      :alt="`Illustration for ${data.title}`"
    />
    <h1>{{ data.title }}</h1>
    <p v-if="data.description" class="description">{{ data.description }}</p>
    <p class="extract">{{ data.extract }}</p>
    <a class="wikilink" v-if="data.url" :href="data.url" target="_blank" rel="noopener noreferrer"
      >Wikipedia</a
    >
  </div>
</template>

<style scoped>
.info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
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
}

img {
  width: auto;
  max-width: 100%;
  max-height: 18rem;
  object-fit: contain;
  border-radius: var(--space-2);
}

.wikilink::after {
  content: "\00A0\2197";
}
</style>
