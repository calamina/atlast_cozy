<script setup lang="ts">
import { authService } from "@/services/auth.service";
import router, { ROUTES } from "@/router";

const emit = defineEmits(["search"]);

const signOut = async () => {
  await authService.signOut({
    fetchOptions: {
      onSuccess: () => {
        router.replace(ROUTES.AUTH.path);
      },
    },
  });
};
</script>

<template>
  <header>
    <!-- <p class="logo"> -->
    <router-link class="logo" :to="ROUTES.HOME.path">Atlast</router-link>
    <!-- </p> -->
    <div class="actions">
      <button type="button" class="search" @click="$emit('search')">
        <span class="icon">&#x2315;</span>
        <span>Search</span>
        <kbd>Ctrl K</kbd>
      </button>
      <button type="button" class="action" @click="signOut()">&#x25C6;</button>
    </div>
  </header>
</template>

<style scoped>
header {
  position: fixed;
  display: grid;
  grid-template-columns: var(--layout-columns);
  align-items: center;
  width: 100vw;
  height: var(--top-bar-height);
  background-color: var(--background-color);
  border-bottom: var(--border);
  z-index: 2;
}

.logo {
  display: flex;
  align-items: center;
  grid-column: var(--layout-sidebar-column);
  width: 100%;
  height: var(--top-bar-height);
  padding-left: var(--side-bar-padding-left);
  padding-right: var(--side-bar-padding);
  text-decoration: none;
  font-size: 1rem;
  font-weight: 700;
  flex-shrink: 0;

  &::after {
    margin-left: 0.25rem;
    display: inline-block;
    content: "";
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    background-color: var(--color-highlight);
  }
}

.actions {
  grid-column: var(--layout-content-column);
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: var(--main-content-container-width);
  margin: 0;
  padding: 0 var(--space-8);

  /* padding: 0 var(--space-3); */
  /* padding: 2rem; */
}

@media (width < 60rem) {
  header {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .logo {
    grid-column: 1;
    width: auto;
    padding-left: 1rem;
    padding-right: 1rem;
  }

  .actions {
    grid-column: 2;
    min-width: 0;
    padding-left: 0;
    padding-right: 1rem;
  }
}

button {
  height: var(--button-height);
  display: flex;
  align-items: center;
  justify-content: center;
  border: var(--border);
  border-radius: var(--border-radius);
  cursor: pointer;

  &.action {
    width: var(--button-height);
    flex-shrink: 0;
    border: none;
    background-color: transparent;
    /* border-radius: 50%; */
    /* background-color: var(--background-color-darker); */
  }
}

.search {
  display: flex;
  flex-flow: row nowrap;
  gap: var(--space-1);
  background-color: var(--color-white);
  padding: var(--space-4);

  :not(.icon) {
    font-size: 0.8rem;
  }
}

kbd {
  border-radius: 0.25rem;
  border: var(--border);
  padding: 0 0.25rem 0.05rem;
  font-weight: 600;
  flex-shrink: 0;
  /* box-shadow: 0 0.1rem 0 0.1rem var(--background-color-darker); */
}
</style>
