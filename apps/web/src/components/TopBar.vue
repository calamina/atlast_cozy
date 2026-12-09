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
  display: flex;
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
  width: var(--side-bar-width);
  height: var(--top-bar-height);
  padding: 0 var(--side-bar-padding);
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 43rem;
  margin: 0 auto;

  /* padding: 0 var(--space-3); */
  /* padding: 2rem; */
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
  /* box-shadow: 0 0.1rem 0 0.1rem var(--background-color-darker); */
}
</style>
