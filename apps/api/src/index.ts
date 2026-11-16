import { serve } from "@hono/node-server";
import { Scalar } from "@scalar/hono-api-reference";
import { logger } from "hono/logger";
import { env } from "./env.js";
import { createRouter } from "./lib/openapi.js";
import { authRoutes, requireAuth } from "./routes/auth.js";
import { locationRoutes } from "./routes/locations.js";
import { matchdayRoutes } from "./routes/matchdays.js";
import { playerRoutes } from "./routes/players.js";

const api = createRouter();
api.get("/health", (c) => c.json({ ok: true }));
api.route("/", authRoutes);

// Rotas de dados exigem sessão; /auth/login, /auth/logout, /health e 404s não.
for (const prefix of ["/players", "/locations", "/matchdays"]) {
  api.use(prefix, requireAuth);
  api.use(`${prefix}/*`, requireAuth);
}
api.route("/", playerRoutes).route("/", locationRoutes).route("/", matchdayRoutes);

// O contrato: gerado a partir das rotas. Em produção só com sessão.
if (env.NODE_ENV === "production") {
  api.use("/openapi.json", requireAuth);
  api.use("/docs", requireAuth);
}

api.openAPIRegistry.registerComponent("securitySchemes", "cookieAuth", {
  type: "apiKey",
  in: "cookie",
  name: "session",
});

api.doc31("/openapi.json", {
  openapi: "3.1.0",
  info: { title: "Fut Casas API", version: "1.0.0", description: "API do app de estatísticas da pelada." },
  servers: [{ url: "/api" }],
});
api.get("/docs", Scalar({ url: "/api/openapi.json", pageTitle: "Fut Casas API" }));

const app = createRouter();
app.use(logger());
app.route("/api", api);

export type AppType = typeof app;

serve({ fetch: app.fetch, port: env.PORT }, ({ port }) => {
  console.log(`API em http://localhost:${port}`);
});
