<script setup lang="ts">
import SearchDialog from "@/components/SearchDialog.vue";
import SideBar from "@/components/SideBar.vue";
import TopBar from "@/components/TopBar.vue";
import { onKeyStroke } from "@vueuse/core";
import { onMounted, ref } from "vue";

const isSearching = ref(false);

const openSearch = () => {
  isSearching.value = true;
  document.body.classList.add("modal-open");
};

const closeSearch = () => {
  isSearching.value = false;
  document.body.classList.remove("modal-open");
};

onMounted(() => {
  onKeyStroke("k", (event) => {
    if (isSearching.value) {
      return;
    }
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      openSearch();
    }
  });
});
</script>

<template>
  <TopBar @search="openSearch()" />
  <SideBar />
  <div class="content">
    <main>
      <RouterView />
    </main>
  </div>
  <SearchDialog v-if="isSearching" @close="closeSearch()" />
</template>

<style scoped>
.content {
  padding-top: var(--top-bar-height);
  padding-left: var(--side-bar-width);
}

main {
  max-width: 43rem;
  margin: 0 auto;
  padding: var(--space-3);
}
</style>
