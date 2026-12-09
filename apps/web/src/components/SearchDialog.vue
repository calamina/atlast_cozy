<script setup lang="ts">
import { useDebounceFn } from "@vueuse/core";
import { useQuery } from "@pinia/colada";
import { computed, onMounted, ref, watch } from "vue";
import { searchWikipedia } from "@/services/wiki.service";
import type { SearchResults } from "api-contract";

const emit = defineEmits<{
  (event: "close"): void;
}>();

const dialogElement = ref<HTMLDialogElement | null>(null);
const search = ref("");
const searchTrimmed = computed(() => search.value.trim());
const searchDebounced = ref("");
const updateDebouncedSearch = useDebounceFn((value: string) => {
  searchDebounced.value = value;
}, 300);
const hasPendingSearch = computed(() => searchTrimmed.value !== searchDebounced.value);

const { data, error, isLoading } = useQuery<SearchResults>({
  key: () => ["search", searchDebounced.value],
  enabled: () => !!searchDebounced.value,
  refetchOnWindowFocus: false,
  query: ({ signal }) => searchWikipedia(searchDebounced.value, signal),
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
      <p v-if="!search">go on !</p>
      <p v-else-if="hasPendingSearch || isLoading">Searching...</p>
      <p v-else-if="error" role="alert">{{ error.message }}</p>
      <p v-else-if="!data?.list.length">No results found.</p>
      <template v-else>
        <a
          v-for="result in data.list"
          :key="result.pageid"
          class="result"
          :href="`https://en.wikipedia.org/?curid=${result.pageid}`"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            v-if="result.thumbnailUrl"
            class="thumbnail"
            :src="result.thumbnailUrl"
            :alt="`Thumbnail for ${result.title}`"
          />
          <div v-else class="thumbnail thumbnail-placeholder" aria-hidden="true">:)</div>
          <div class="result-copy">
            <strong>{{ result.title }}</strong>
            <span>{{ result.snippet.replace(/<[^>]*>/g, "") }}</span>
          </div>
        </a>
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
  backdrop-filter: blur(10px);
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
  height: var(--button-height);
  border: var(--border);
  display: flex;
  align-items: center;
  background-color: var(--background-color-darker);
  cursor: pointer;
  border-radius: var(--border-radius);
  padding: 0 var(--space-5);

  &.close {
    padding: 0;
    width: var(--button-height);
    justify-content: center;
    flex-shrink: 0;
    border: none;
    background-color: transparent;
  }
}

label {
  border: var(--border);
  padding: 0 0 0 var(--space-5);
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-4);
  background-color: var(--color-white);
  border-radius: var(--border-radius);
}

input {
  width: 100%;
  height: var(--button-height);
  padding: 0 var(--space-3);
  border: none;
  background-color: transparent;
  outline-offset: -3px;
  border-top-right-radius: var(--border-radius);
  border-bottom-right-radius: var(--border-radius);
}

.content {
  flex: 0 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: var(--space-6);
}

.result-count {
  font-size: 0.8rem;
}

.result {
  display: flex;
  align-items: flex-start;
  gap: var(--space-5);
  padding: var(--space-3);
  color: inherit;
  text-decoration: none;
  border-radius: var(--space-5);

  &:hover {
    background-color: var(--color-white);
  }

  &:hover .result-copy strong {
    text-decoration: underline;
  }
}

.result-copy {
  display: flex;
  flex-flow: column;
  gap: var(--space-1);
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
