<script setup lang="ts"></script>

<template>
  <aside>
    <div class="content">
      <p>sidebar</p>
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
  border-right: var(--border);
  z-index: 1;
}

@media (width < 60rem) {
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
  padding: var(--space-3) 0;
}
</style>
