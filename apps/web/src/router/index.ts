import { authClient } from "@/auth-client";
import AuthView from "@/views/AuthView.vue";
import HomeView from "@/views/HomeView.vue";
import { createRouter, createWebHistory } from "vue-router";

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

const router_routes = [
  { name: ROUTES.HOME.name, path: ROUTES.HOME.path, component: HomeView },
  { name: ROUTES.AUTH.name, path: ROUTES.AUTH.path, component: AuthView },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: router_routes,
});

router.beforeEach(async (to) => {
  const { data: session } = await authClient.getSession();
  if (!session && to.name !== ROUTES.AUTH.name) {
    // console.debug("not connected");
    return { name: ROUTES.AUTH.name };
  }
  // console.debug("connected");
});

export default router;
