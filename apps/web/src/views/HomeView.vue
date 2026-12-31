<script setup lang="ts">
import { useQuery } from "@pinia/colada";
import { getMediaCollection } from "@/services/media.service";
import { ROUTES } from "@/router";

const { data, error, isLoading } = useQuery({
  key: () => ["collection"],
  refetchOnWindowFocus: false,
  query: ({ signal }) => getMediaCollection({ signal }),
});
</script>

<template>
  <article>
    <h1>Your collection</h1>
    <p v-if="isLoading">Loading your collection...</p>
    <p v-else-if="error" role="alert">{{ error.message }}</p>
    <p v-else-if="!data?.list.length">Your collection is empty.</p>
    <ul v-else>
      <li v-for="entry in data.list" :key="entry.pageid">
        <router-link
          :to="{
            name: ROUTES.MEDIA.name,
            params: { title: entry.title.replaceAll(' ', '_') },
          }"
        >
          <strong>{{ entry.title }}</strong>
        </router-link>
        <span>{{ entry.userData.status }}</span>
        <span v-if="entry.userData.favorite">Favorite</span>
        <span v-if="entry.userData.rating">Rating: {{ entry.userData.rating }}/10</span>
        <span v-if="entry.userData.tags.length">Tags: {{ entry.userData.tags.join(', ') }}</span>
      </li>
    </ul>
  </article>
</template>

<style scoped>
article {
  display: flex;
  flex-flow: column;
  justify-content: start;
  align-items: start;
  gap: var(--space-4);
  padding: var(--space-7) 0;
}

h1 {
  padding-top: var(--space-3);
  padding-bottom: var(--space-3);
  font-size: 1.6rem;
  font-weight: 650;
}

p {
  line-height: 1.5;
}

ul {
  display: grid;
  gap: var(--space-4);
  list-style: none;
  padding: 0;
}

li {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  align-items: baseline;
}
</style>
