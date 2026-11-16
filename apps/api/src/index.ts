import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { logger } from "hono/logger";
import { auth, requireAuth } from "./auth.js";
import { env } from "./env.js";

const api = new Hono()
  .get("/health", (c) => c.json({ ok: true }))
  .route("/auth", auth);

// Rotas protegidas entram aqui.
api.use("/private/*", requireAuth);

const app = new Hono().use(logger()).route("/api", api);

export type AppType = typeof app;

serve({ fetch: app.fetch, port: env.PORT }, ({ port }) => {
  console.log(`API em http://localhost:${port}`);
});
