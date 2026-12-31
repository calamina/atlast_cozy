import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { API_PATHS } from "./constants.js";
import type { ApiEnv } from "./middleware/api-env.js";
import { rateLimitRequests } from "./middleware/rate-limit.js";
import { auth } from "./services/auth.js";
import { requireAuthentication } from "./middleware/require-authentication.js";
import { collectionRoutes } from "./routes/collection.js";
import { mediaRoutes } from "./routes/media.js";
import { searchRoutes } from "./routes/search.js";

const app = new Hono<ApiEnv>();

const corsOptions = {
  origin: ["http://localhost:5173", "http://192.168.1.27:5173"],
  allowMethods: ["GET", "POST", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

app.use(`${API_PATHS.ROOT}/*`, cors(corsOptions));
app.use(`${API_PATHS.ROOT}/*`, rateLimitRequests);
app.use(`${API_PATHS.ROOT}/*`, requireAuthentication);

app.on(["POST", "GET"], `${API_PATHS.AUTH}/*`, (c) => auth.handler(c.req.raw));

app.route(API_PATHS.ROOT, searchRoutes);
app.route(API_PATHS.ROOT, collectionRoutes);
app.route(API_PATHS.ROOT, mediaRoutes);

serve({
  fetch: app.fetch,
  port: 3000,
});
