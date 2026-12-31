export { API_PATHS } from "api-contract";

export const AUTH_KEY = "authSession" as const;

export const API_ERROR_CODES = {
  AUTHENTICATION_REQUIRED: "AUTHENTICATION_REQUIRED",
  AUTHENTICATION_UNAVAILABLE: "AUTHENTICATION_UNAVAILABLE",
  RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED",
} as const;

export const RATE_LIMIT_HEADERS = {
  LIMIT: "X-RateLimit-Limit",
  REMAINING: "X-RateLimit-Remaining",
  RETRY_AFTER: "Retry-After",
} as const;

export const RATE_LIMIT_BUCKET_PREFIXES = {
  API_IP: "api-ip",
  API_USER: "api-user",
  AUTH_IP: "auth-ip",
  EXPENSIVE_IP: "expensive-ip",
  EXPENSIVE_USER: "expensive-user",
} as const;
