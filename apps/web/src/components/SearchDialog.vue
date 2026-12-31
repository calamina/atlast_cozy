<script setup lang="ts">
import { useDebounceFn } from "@vueuse/core";
import { useQuery } from "@pinia/colada";
import { computed, onMounted, ref, watch } from "vue";
import { searchMediaCollectionAndWikipedia } from "@/services/search.service";
import type { MediaSearchResults } from "api-contract";
import { ROUTES } from "@/router";

const emit = defineEmits<{
  (event: "close"): void;
}>();

const dialogElement = ref<HTMLDialogElement | null>(null);
const search = ref("");
const searchTrimmed = computed(() => search.value.trim());
const searchDebounced = ref("");
const updateDebouncedSearch = useDebounceFn((value: string) => {
  searchDebounced.value = value;
}, 400);
const hasPendingSearch = computed(() => searchTrimmed.value !== searchDebounced.value);

const { data, error, isLoading } = useQuery<MediaSearchResults>({
  key: () => ["search", searchDebounced.value],
  enabled: () => !!searchDebounced.value,
  refetchOnWindowFocus: false,
  query: ({ signal }) => searchMediaCollectionAndWikipedia(searchDebounced.value, signal),
});

watch(searchTrimmed, updateDebouncedSearch);

onMounted(() => dialogElement.value?.showModal());

const closeDialog = () => dialogElement.value?.close();
</script>

<template>
  <dialog ref="dialogElement" closedby="any" @close="emit('close')">
    <div class="actions">
      <label aria-label="Search">
        <span>&#x2315;</span>
        <input type="text" v-model="search" placeholder="Search collection & new media" />
      </label>
      <button type="button" class="close" @click="closeDialog()">&#x2717;</button>
    </div>
    <div class="content">
      <p v-if="hasPendingSearch">Typing...</p>
      <p v-if="isLoading">Searching...</p>
      <p v-else-if="error" role="alert">{{ error.message }}</p>
      <p v-else-if="search && !hasPendingSearch && !data?.list.length">No results found.</p>
      <template v-else-if="data">
        <router-link
          :to="{
            name: ROUTES.MEDIA.name,
            params: { title: result.title.replaceAll(' ', '_') },
          }"
          v-for="result in data.list"
          :key="result.title"
          class="result"
          @click="closeDialog()"
        >
          <img
            v-if="result.thumbnailUrl"
            class="thumbnail"
            :src="result.thumbnailUrl"
            :alt="`Thumbnail for ${result.title}`"
            loading="lazy"
          />
          <div v-else class="thumbnail thumbnail-placeholder" aria-hidden="true">:)</div>
          <div class="result-info">
            <h3>{{ result.title }}</h3>
            <span class="description">{{ result.snippet }}</span>
          </div>
        </router-link>
      </template>
    </div>
  </dialog>
</template>

<style scoped>
dialog {
  flex-flow: column;
  gap: var(--space-3);
  width: min(42rem, calc(100vw - 2rem));
  margin: 3rem auto auto;
  padding: var(--space-6);
  border: var(--border);
  border-radius: var(--space-5);
  background-color: var(--background-color-darker);
  opacity: 1;
  transform: none;
  min-height: 12rem;
  max-height: calc(100svh - 6rem);

  &:open {
    display: flex;
  }
  @starting-style {
    opacity: 0;
    transform: translateY(-1rem);
  }
  transition:
    opacity 80ms ease-out,
    transform 80ms ease-out;
}

dialog::backdrop {
  background-color: rgb(0 0 0 / 40%);
  opacity: 1;

  @starting-style {
    opacity: 0;
  }
  transition: opacity 80ms ease-out;
}

.actions {
  display: flex;
  gap: var(--space-3);
}

button {
  height: var(--input-height);
  border: var(--border);
  display: flex;
  align-items: center;
  background-color: var(--background-color-darker);
  cursor: pointer;
  border-radius: var(--border-radius);
  padding: 0 var(--space-5);

  &.close {
    padding: 0;
    width: var(--input-height);
    justify-content: center;
    flex-shrink: 0;
    font-size: 1.2rem;
    border: none;
    background-color: transparent;
  }
}

label {
  border: none;
  padding: 0 0 0 var(--space-5);
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background-color: var(--color-white);
  border-radius: var(--border-radius);

  &:has(input:focus-visible) {
    outline-offset: -3px;
    outline: 2px solid var(--color);
  }
}

input {
  width: 100%;
  height: var(--input-height);
  padding-right: var(--space-3);
  border: none;
  background-color: transparent;
  outline: none;
  border-top-right-radius: var(--border-radius);
  border-bottom-right-radius: var(--border-radius);
}

.content {
  display: flex;
  flex-flow: column;
  gap: var(--space-3);
  flex: 0 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: var(--space-6);
}

.result {
  display: flex;
  align-items: flex-start;
  gap: var(--space-5);
  padding: var(--space-3);
  color: inherit;
  text-decoration: none;
  border-radius: var(--space-5);

  &:hover,
  &:focus-visible {
    background-color: var(--color-white);
  }

  &:focus-visible {
    outline-offset: -2px;
  }
}

.result-info {
  display: flex;
  flex-flow: column;
  gap: var(--space-1);
  min-width: 0;
}

h3 {
  font-size: 1.2rem;
  font-weight: 650;
}

.description {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  line-height: 1.2;
}

.thumbnail {
  flex: 0 0 5rem;
  width: 5rem;
  height: 5rem;
  object-fit: cover;
  border-radius: var(--space-2);
}

.thumbnail-placeholder {
  background-color: var(--background-color);
  display: grid;
  place-items: center;
  color: var(--border-color);
}
</style>
