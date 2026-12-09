import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./services/auth.js";
import { mediaRoutes } from "./routes/media.js";
import { searchRoutes } from "./routes/search.js";

const app = new Hono();

const corsOptions = {
  origin: ["http://localhost:5173", "http://192.168.1.27:5173"],
  allowMethods: ["GET", "POST", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

app.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.use("/api/*", cors(corsOptions));

app.route("/api", searchRoutes);
app.route("/api", mediaRoutes);

serve({
  fetch: app.fetch,
  port: 3000,
});
