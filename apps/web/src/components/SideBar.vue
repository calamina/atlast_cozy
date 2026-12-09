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
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  overscroll-behavior: contain;
  overflow: hidden auto;
  /* inset-inline-start: 0; */
  width: var(--side-bar-width);
  padding-top: var(--top-bar-height);
  padding-left: var(--side-bar-padding);
  padding-right: var(--side-bar-padding);
  border-right: var(--border);
  /* background-color: antiquewhite; */
  z-index: 1;
}

.content {
  padding: var(--space-3) 0;
}
</style>
