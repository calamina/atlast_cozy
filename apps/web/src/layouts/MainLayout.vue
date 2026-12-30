<script setup lang="ts">
import SearchDialog from "@/components/SearchDialog.vue";
import SideBar from "@/components/SideBar.vue";
import TopBar from "@/components/TopBar.vue";
import { onKeyStroke } from "@vueuse/core";
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const isSearching = ref(false);

const openSearch = () => {
  isSearching.value = true;
  document.body.classList.add("dialog-open");
};

const closeSearch = () => {
  isSearching.value = false;
  document.body.classList.remove("dialog-open");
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

onBeforeUnmount(closeSearch);

watch(() => route.fullPath, closeSearch);
</script>

<template>
  <div class="layout">
    <TopBar @search="openSearch()" />
    <SideBar />
    <div class="content">
      <div class="main-container">
        <main>
          <RouterView />
        </main>
      </div>
    </div>
    <SearchDialog v-if="isSearching" @close="closeSearch()" />
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: var(--layout-columns);
  align-items: start;
  min-height: 100vh;
}

.content {
  grid-column: var(--layout-content-column);
  grid-row: 1;
  min-width: 0;
  padding-top: var(--top-bar-height);
}

.main-container {
  width: 100%;
  max-width: var(--main-content-container-width);
  /* padding: 0 var(--space-5); */
  /* display: flex;
  justify-content: center; */
  /* padding: var(--space-5) 0 var(--space-8); */
}

main {
  width: 100%;
  max-width: var(--main-content-width);
  margin: 0;
}
</style>
