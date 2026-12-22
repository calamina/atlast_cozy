<script setup lang="ts">
import { ref } from "vue";
import { useMutation } from "@pinia/colada";
import { authService } from "@/services/auth.service";
import router, { ROUTES } from "@/router";
import FormInput from "@/components/FormInput.vue";
// import Flowers from "@/components/Flowers.vue";

const form = ref({
  username: "",
  password: "",
});

const {
  mutate: signIn,
  error,
  isLoading,
} = useMutation({
  mutation: async (credentials: { username: string; password: string }) => {
    const result = await authService.signInWithUsername(credentials);

    if (result.error) {
      throw new Error(result.error.message ?? "Sign-in failed.", { cause: result.error.code });
    }

    return result.data;
  },
  onSuccess: () => {
    router.replace(ROUTES.HOME.path);
  },
  onError: () => {
    const firstInput = document.querySelector("input");
    if (firstInput) {
      firstInput.focus();
    }
  },
});

function submitAuthForm() {
  signIn({
    username: form.value.username,
    password: form.value.password,
  });
}
</script>

<template>
  <main>
    <form @submit.prevent="submitAuthForm">
      <!-- <Flowers /> -->
      <h1>Atlast</h1>
      <FormInput label="Username" v-model="form.username" />
      <FormInput label="Password" v-model="form.password" type="password" />
      <p class="error" v-if="error" role="alert">
        {{ error.message }}
      </p>
      <button :disabled="isLoading" type="submit">
        {{ isLoading ? "Signing in..." : "Sign in" }}
      </button>
      <!-- <Flowers /> -->
    </form>
  </main>
</template>

<style scoped>
main {
  display: grid;
  height: 100svh;
  place-items: center;
}

h1 {
  text-align: center;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: var(--space-5);
  padding-left: 0.85rem;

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

form {
  display: flex;
  flex-flow: column;
  gap: var(--space-4);
}

button {
  padding: var(--padding-button);
  border-radius: var(--border-radius);
  border: var(--border-highlight);
  background-color: var(--background-color-darker);
  background-color: var(--color-highlight-muted);
  cursor: pointer;

  &[type="submit"] {
    margin-top: var(--space-4);
  }
}

.error {
  padding: 0 var(--space-3);
  border-radius: var(--border-radius);
  font-style: italic;
  opacity: 0.8;
  font-size: var(--font-small);
  text-align: center;
}
</style>
