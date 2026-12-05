import { createAuthClient } from "better-auth/vue";
import { usernameClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  // LOCAL
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000",
  // LAN
  // baseURL: import.meta.env.VITE_API_URL ?? "http://192.168.1.27:3000",
  plugins: [usernameClient()],
});
