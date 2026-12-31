import { ApiErrorSchema } from "api-contract";
import { createMiddleware } from "hono/factory";
import type { Context } from "hono";
import {
  API_ERROR_CODES,
  API_PATHS,
  RATE_LIMIT_BUCKET_PREFIXES,
  RATE_LIMIT_HEADERS,
} from "../constants.js";
import type { ApiEnv } from "./api-env.js";

const WINDOW_MS = 60_000;
const WINDOW_SECONDS = WINDOW_MS / 1000;
const MAX_BUCKETS = 50_000;
const CLEANUP_INTERVAL = 256;
const API_REQUEST_LIMIT = 120;
const EXPENSIVE_REQUEST_LIMIT = 30;
const AUTH_POST_REQUEST_LIMIT = 10;
const AUTH_OTHER_REQUEST_LIMIT = 60;
const UNKNOWN_CLIENT_IP = "unknown";

const RATE_LIMIT_ERROR = {
  message: "Too many requests. Please try again later.",
  code: API_ERROR_CODES.RATE_LIMIT_EXCEEDED,
} as const;

type Bucket = {
  count: number;
  resetAt: number;
};

type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfter: number;
};

const buckets = new Map<string, Bucket>();
let checksSinceCleanup = 0;

function removeExpiredBuckets(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt > now) {
      break;
    }
    buckets.delete(key);
  }
}

function checkRateLimit(key: string, limit: number): RateLimitResult {
  const now = Date.now();
  let bucket = buckets.get(key);

  if (bucket && bucket.resetAt <= now) {
    buckets.delete(key);
    bucket = undefined;
  }

  if (!bucket && buckets.size >= MAX_BUCKETS) {
    removeExpiredBuckets(now);

    if (buckets.size >= MAX_BUCKETS) {
      return { allowed: false, limit, remaining: 0, retryAfter: WINDOW_SECONDS };
    }
  }

  if (!bucket) {
    bucket = { count: 0, resetAt: now + WINDOW_MS };
    buckets.set(key, bucket);
  }

  bucket.count += 1;
  checksSinceCleanup += 1;
  if (checksSinceCleanup >= CLEANUP_INTERVAL) {
    checksSinceCleanup = 0;
    removeExpiredBuckets(now);
  }

  const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
  return {
    allowed: bucket.count <= limit,
    limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfter,
  };
}

function applyRateLimit(c: Context<ApiEnv>, result: RateLimitResult) {
  c.header(RATE_LIMIT_HEADERS.LIMIT, String(result.limit));
  c.header(RATE_LIMIT_HEADERS.REMAINING, String(result.remaining));

  if (result.allowed) {
    return undefined;
  }

  c.header(RATE_LIMIT_HEADERS.RETRY_AFTER, String(result.retryAfter));
  return c.json(ApiErrorSchema.parse(RATE_LIMIT_ERROR), 429);
}

function isExpensiveEndpoint(c: Context<ApiEnv>) {
  return (
    c.req.path === `${API_PATHS.ROOT}${API_PATHS.SEARCH}` ||
    c.req.path === `${API_PATHS.ROOT}${API_PATHS.MEDIA}`
  );
}

export function checkAuthenticatedUserRateLimit(
  c: Context<ApiEnv>,
  userId: string,
) {
  const generalResult = checkRateLimit(
    `${RATE_LIMIT_BUCKET_PREFIXES.API_USER}:${userId}`,
    API_REQUEST_LIMIT,
  );
  const generalResponse = applyRateLimit(c, generalResult);
  if (generalResponse) {
    return generalResponse;
  }

  if (isExpensiveEndpoint(c)) {
    const expensiveResult = checkRateLimit(
      `${RATE_LIMIT_BUCKET_PREFIXES.EXPENSIVE_USER}:${userId}`,
      EXPENSIVE_REQUEST_LIMIT,
    );
    return applyRateLimit(c, expensiveResult);
  }

  return undefined;
}

export const rateLimitRequests = createMiddleware<ApiEnv>(async (c, next) => {
  if (c.req.method === "OPTIONS") {
    await next();
    return;
  }

  const clientIp = c.env.incoming.socket.remoteAddress ?? UNKNOWN_CLIENT_IP;
  const isAuthEndpoint =
    c.req.path === API_PATHS.AUTH || c.req.path.startsWith(`${API_PATHS.AUTH}/`);

  if (isAuthEndpoint) {
    const limit =
      c.req.method === "POST" ? AUTH_POST_REQUEST_LIMIT : AUTH_OTHER_REQUEST_LIMIT;
    const response = applyRateLimit(
      c,
      checkRateLimit(
        `${RATE_LIMIT_BUCKET_PREFIXES.AUTH_IP}:${clientIp}:${c.req.method}`,
        limit,
      ),
    );
    if (response) {
      return response;
    }

    await next();
    return;
  }

  const generalResponse = applyRateLimit(
    c,
    checkRateLimit(`${RATE_LIMIT_BUCKET_PREFIXES.API_IP}:${clientIp}`, API_REQUEST_LIMIT),
  );
  if (generalResponse) {
    return generalResponse;
  }

  if (isExpensiveEndpoint(c)) {
    const expensiveResponse = applyRateLimit(
      c,
      checkRateLimit(
        `${RATE_LIMIT_BUCKET_PREFIXES.EXPENSIVE_IP}:${clientIp}`,
        EXPENSIVE_REQUEST_LIMIT,
      ),
    );
    if (expensiveResponse) {
      return expensiveResponse;
    }
  }

  await next();
});
