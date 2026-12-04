<script setup lang="ts">
import { ref } from "vue";
import { authClient } from "./auth-client";
import { useMutation } from "@pinia/colada";

const username = ref("");
const password = ref("");

const {
  mutate: signIn,
  error,
  isLoading,
} = useMutation({
  mutation: async (credentials: { username: string; password: string }) => {
    const result = await authClient.signIn.username(credentials);

    if (result.error) {
      throw new Error(result.error.message ?? "Sign-in failed.");
    }

    return result.data;
  },
});

function submitAuthForm() {
  signIn({
    username: username.value,
    password: password.value,
  });
}
</script>

<template>
  <main>
    <form @submit.prevent="submitAuthForm">
      <label>
        Username
        <input v-model="username" autocomplete="name" name="name" required />
      </label>
      <label>
        Password
        <input
          v-model="password"
          :autocomplete="'current-password'"
          name="password"
          required
          type="password"
        />
      </label>
      <button :disabled="isLoading" type="submit">
        {{ isLoading ? "Signing in..." : "Sign in" }}
      </button>
    </form>
    <p v-if="error" role="alert">{{ error.message }}</p>
  </main>
</template>

<style scoped>
main {
  display: grid;
  height: 100svh;
  place-items: center;
}

form {
  display: flex;
  flex-flow: column;
  gap: 1rem;
}
</style>
