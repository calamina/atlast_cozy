<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useMutation } from "@pinia/colada";
import { authClient } from "@/auth-client";
import router, { ROUTES } from "@/router";
// import Flowers from "@/components/Flowers.vue";

const username = ref("");
const password = ref("");
const isIntroPlayed = ref(false);

onMounted(() => setTimeout(() => (isIntroPlayed.value = true), 500));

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
  onSuccess: () => {
    router.replace(ROUTES.HOME.path);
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
  <Transition mode="out-in">
    <div v-if="!isIntroPlayed" class="intro">
      <p>Atlast</p>
    </div>
    <form v-else @submit.prevent="submitAuthForm">
      <label>
        <span>Username</span>
        <input v-model="username" autocomplete="name" name="name" required />
      </label>
      <label>
        <span>Password</span>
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
  </Transition>
  <p v-if="error" role="alert">{{ error.message }}</p>
</template>

<style scoped>
form {
  display: flex;
  flex-flow: column;
  gap: var(--space-4);
}

label {
  display: flex;
  flex-flow: column;
  gap: var(--space-1);

  span {
    font-size: var(--font-small);
    /* color: var(--color-muted); */
  }
}

input {
  padding: var(--padding-input);
  border-radius: var(--border-radius);
  border: var(--border);
  box-shadow: none;
  background-color: var(--color-white);
}

button {
  padding: var(--padding-button);
  border-radius: var(--border-radius);
  border: var(--border);
  background-color: var(--background-color-darker);
  cursor: pointer;

  &[type="submit"] {
    margin-top: var(--space-3);
  }
}

.v-enter-active,
.v-leave-active {
  transition: opacity 0.5s ease;
}

.v-enter-from,
.v-leave-to {
  opacity: 0;
}
</style>
