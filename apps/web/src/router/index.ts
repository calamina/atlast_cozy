import { authService } from "@/services/auth.service";
import { createRouter, createWebHistory } from "vue-router";
import AuthView from "@/views/AuthView.vue";
import HomeView from "@/views/HomeView.vue";
import MainLayout from "@/layouts/MainLayout.vue";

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

const ACCESS = {
  GUEST: "guest",
  AUTHENTICATED: "authenticated",
} as const;

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: ROUTES.HOME.path,
      component: MainLayout,
      children: [
        {
          path: "",
          name: ROUTES.HOME.name,
          component: HomeView,
          meta: { access: ACCESS.AUTHENTICATED },
        },
      ],
    },
    {
      name: ROUTES.AUTH.name,
      path: ROUTES.AUTH.path,
      component: AuthView,
      meta: { access: ACCESS.GUEST },
    },
  ],
});

router.beforeEach(async (to) => {
  const isGuestRoute = to.meta.access === ACCESS.GUEST;

  try {
    const { data: session, error } = await authService.getSession();

    if (error) {
      return isGuestRoute
        ? true
        : { name: ROUTES.AUTH.name, query: { reason: "session-check-failed" } };
    }

    if (session) {
      return isGuestRoute ? { name: ROUTES.HOME.name } : true;
    }

    return isGuestRoute ? true : { name: ROUTES.AUTH.name };
  } catch {
    return isGuestRoute
      ? true
      : { name: ROUTES.AUTH.name, query: { reason: "server-unavailable" } };
  }
});

export default router;
