<script setup lang="ts">
import { onMounted, ref } from "vue";

interface Flower {
  id: number;
  color: string;
  top: number;
  left: number;
  angle: number;
  size?: number;
}

const total = 2;
// const total = Math.floor(Math.random() * 10);
const flowers = ref<Array<Flower>>([]);
const petals = [
  { x: 0, y: -1 },
  { x: -1, y: 0 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
];

const getAngle = () => Math.floor(Math.random() * 360);

onMounted(() => {
  const bounds = document.querySelector(".flowers")?.getBoundingClientRect() ?? {
    x: 0,
    y: 0,
    height: 0,
    width: 0,
  };
  const setX = () => Math.random() * bounds.width;
  const setY = () => Math.random() * bounds.height;
  // const setPositionValue = () => (Math.floor(Math.random() * 4) * Math.random() < 0.5 ? -1 : 1);

  for (let i = 0; i <= total; i++) {
    const angle = getAngle();
    flowers.value.push({
      id: i,
      color: `oklch(75% 0.2 ${angle})`,
      top: setY(),
      left: setX(),
      angle,
    });
  }
});
</script>

<template>
  <div class="flowers" aria-hidden="true">
    <div
      class="flower"
      v-for="flower in flowers"
      :key="flower.id"
      :style="{
        'animation-delay': `${flower.id * 60}ms`,
        top: `${flower.top}px`,
        left: `${flower.left}px`,
        // transform: `rotate(${flower.angle}deg)`,
      }"
    >
      <span
        v-for="petal in petals"
        :style="{
          'background-color': flower.color,
          top: `${petal.x / 3}rem`,
          left: `${petal.y / 3}rem`,
        }"
      ></span>
    </div>
  </div>
</template>

<style scoped>
.flowers {
  position: absolute;
  z-index: -1;
  width: 100%;
  height: 100svh;
  top: 0;
  left: 0;
  overflow: hidden;
  /* position: relative;
  z-index: -1;
  width: 50%;
  align-self: center;
  height: 3rem;
  width: 4rem; */
}

.flower {
  position: absolute;
  animation: bloom 400ms both ease-out;
}

span {
  display: flex;
  width: 0.5rem;
  height: 0.5rem;
  position: absolute;
  border-radius: 50%;
  /* opacity: 0.1; */
}

@keyframes bloom {
  0% {
    opacity: 0;
    /* transform: scale(1.2); */
  }
  33% {
    opacity: 0;
    /* transform: scale(1.2); */
  }
  100% {
    opacity: 1;
  }
}
</style>
