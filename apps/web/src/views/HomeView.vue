<script setup lang="ts">
import { authClient } from "@/auth-client";
import router, { ROUTES } from "@/router";

const signOut = async () => {
  await authClient.signOut({
    fetchOptions: {
      onSuccess: () => {
        router.replace(ROUTES.AUTH.path);
      },
    },
  });
};
</script>

<template>
  <h1>home</h1>
  <button @click="signOut()">DISCONNECT</button>
</template>

<style scoped></style>
