import { authClient } from "@/auth-client";
import { createRouter, createWebHistory } from "vue-router";
import AuthView from "@/views/AuthView.vue";
import HomeView from "@/views/HomeView.vue";

export const ROUTES = {
  HOME: {
    path: "/",
    name: "home",
  },
  AUTH: {
    path: "/auth",
    name: "auth",
  },
} as const;

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { name: ROUTES.HOME.name, path: ROUTES.HOME.path, component: HomeView },
    { name: ROUTES.AUTH.name, path: ROUTES.AUTH.path, component: AuthView },
  ],
});

router.beforeEach(async (to) => {
  const { data: session } = await authClient.getSession();
  if (!session && to.name !== ROUTES.AUTH.name) {
    return { name: ROUTES.AUTH.name };
  }
});

export default router;
