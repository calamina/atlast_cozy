<script setup lang="ts"></script>

<template>
  <nav>
    <RouterLink to="/">Go to Home</RouterLink>
    <RouterLink to="/auth">Go to Auth</RouterLink>
  </nav>
  <main>
    <RouterView />
  </main>
  <main></main>
</template>

<style scoped>
main {
  display: grid;
  height: 100svh;
  place-items: center;
}
</style>
