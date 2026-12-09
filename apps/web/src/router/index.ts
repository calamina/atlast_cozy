import { authService } from "@/services/auth.service";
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
  MEDIA: {
    path: "/media/:title",
    name: "media",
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
      component: () => import("@/layouts/MainLayout.vue"),
      children: [
        {
          path: "",
          name: ROUTES.HOME.name,
          component: () => import("@/views/HomeView.vue"),
          meta: { access: ACCESS.AUTHENTICATED },
        },
        {
          path: ROUTES.MEDIA.path,
          name: ROUTES.MEDIA.name,
          component: () => import("@/views/MediaView.vue"),
          meta: { access: ACCESS.AUTHENTICATED },
        },
      ],
    },
    {
      name: ROUTES.AUTH.name,
      path: ROUTES.AUTH.path,
      component: () => import("@/views/AuthView.vue"),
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
