<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { ROUTES } from "@/router";

const route = useRoute();
const recentMediaTitles = ref<Array<string>>([]);
const currentMediaTitle = computed(() =>
  typeof route.params.title === "string" ? route.params.title : undefined,
);
const recentMediaPages = computed(() =>
  recentMediaTitles.value.filter((title) => title !== currentMediaTitle.value),
);

watch(
  currentMediaTitle,
  (title) => {
    if (!title || recentMediaTitles.value.includes(title)) {
      return;
    }

    recentMediaTitles.value = [title, ...recentMediaTitles.value].slice(0, 5);
  },
  { immediate: true },
);
</script>

<template>
  <aside>
    <div class="content">
      <router-link
        v-if="route.name !== ROUTES.HOME.name"
        class="back-link"
        :to="{ name: ROUTES.HOME.name }"
      >
        Back home
      </router-link>
      <p class="hello" v-else>Hello :)</p>

      <nav v-if="recentMediaPages.length" aria-label="Recently visited media pages">
        <h2>Recently visited</h2>
        <ul>
          <li v-for="title in recentMediaPages" :key="title">
            <router-link :to="{ name: ROUTES.MEDIA.name, params: { title } }">
              {{ title.replaceAll("_", " ") }}
            </router-link>
          </li>
        </ul>
      </nav>
    </div>
  </aside>
</template>

<style scoped>
aside {
  position: sticky;
  top: 0;
  grid-column: var(--layout-sidebar-column);
  grid-row: 1;
  height: 100vh;
  overscroll-behavior: contain;
  overflow: hidden auto;
  padding-top: var(--top-bar-height);
  padding-left: var(--side-bar-padding-left);
  padding-right: var(--side-bar-padding);
  z-index: 1;
}

@media (width < 70rem) {
  aside {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    grid-column: auto;
    grid-row: auto;
    height: auto;
    width: calc(100vw - 4rem);
    max-width: 20rem;
    padding: 2rem 2rem 6rem;
    background-color: var(--background-color);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transform: translateX(-100%);
    transition: none;
  }

  aside.open {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transform: translateX(0);
  }
}

.content {
  padding: var(--space-8) 0 var(--space-3);
  display: flex;
  flex-flow: column;
}

.back-link {
  text-decoration: none;
  margin-bottom: var(--space-7);

  &:hover {
    text-decoration: underline;
  }
  &::before {
    content: "\2190\00A0";
  }
}

.hello {
  margin-bottom: var(--space-7);
}

h2 {
  font-size: 1rem;
  opacity: 0.6;
  margin-bottom: var(--space-3);
}

ul {
  display: flex;
  flex-flow: column;
  gap: var(--space-3);
  list-style-type: none;
  padding: 0;
  margin: 0;

  li {
    line-height: 1.2;
  }

  a {
    text-decoration: none;
    &:hover {
      text-decoration: underline;
    }
  }
}
</style>
