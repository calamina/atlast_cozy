import { ApiErrorSchema } from "api-contract";
import { createMiddleware } from "hono/factory";
import {
  API_ERROR_CODES,
  API_PATHS,
  AUTH_KEY,
} from "../constants.js";
import type { ApiEnv } from "./api-env.js";
import { checkAuthenticatedUserRateLimit } from "./rate-limit.js";
import { auth } from "../services/auth.js";

type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

declare module "hono" {
  interface ContextVariableMap {
    [AUTH_KEY]: AuthSession;
  }
}

const AUTHENTICATION_ERRORS = {
  UNAUTHORIZED: {
    message: "You must be signed in to use this API.",
    code: API_ERROR_CODES.AUTHENTICATION_REQUIRED,
  },
  SESSION_UNAVAILABLE: {
    message: "Authentication is temporarily unavailable.",
    code: API_ERROR_CODES.AUTHENTICATION_UNAVAILABLE,
  },
} as const;

export const requireAuthentication = createMiddleware<ApiEnv>(async (c, next) => {
  if (
    c.req.method === "OPTIONS" ||
    c.req.path === API_PATHS.AUTH ||
    c.req.path.startsWith(`${API_PATHS.AUTH}/`)
  ) {
    await next();
    return;
  }

  let session: AuthSession | null;
  try {
    session = await auth.api.getSession({ headers: c.req.raw.headers });
  } catch (error) {
    console.error("Failed to check the session for an API request.", error);
    return c.json(ApiErrorSchema.parse(AUTHENTICATION_ERRORS.SESSION_UNAVAILABLE), 503);
  }

  if (!session) {
    return c.json(ApiErrorSchema.parse(AUTHENTICATION_ERRORS.UNAUTHORIZED), 401);
  }

  const rateLimitResponse = checkAuthenticatedUserRateLimit(c, session.user.id);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  c.set(AUTH_KEY, session);
  await next();
});
