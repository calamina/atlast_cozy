import { createAuthClient } from "better-auth/vue";
import { usernameClient } from "better-auth/client/plugins";

const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000",
  plugins: [usernameClient()],
});

export const authService = {
  getSession: () => authClient.getSession(),
  signInWithUsername: (credentials: { username: string; password: string }) =>
    authClient.signIn.username(credentials),
  signOut: (...args: Parameters<typeof authClient.signOut>) => authClient.signOut(...args),
};
