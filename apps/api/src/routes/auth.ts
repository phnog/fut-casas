import { timingSafeEqual } from "node:crypto";
import { createRoute } from "@hono/zod-openapi";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { sign, verify } from "hono/jwt";
import { createMiddleware } from "hono/factory";
import { loginSchema, okSchema } from "@fut-casas/shared";
import { env } from "../env.js";
import { createRouter, errorResponse, jsonBody, jsonContent, protectedRoute } from "../lib/openapi.js";

const COOKIE = "session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 dias
const isProd = env.NODE_ENV === "production";

function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

// Rate limit simples em memória: 5 tentativas por minuto por IP.
const attempts = new Map<string, { count: number; reset: number }>();
function limited(ip: string) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.reset < now) {
    attempts.set(ip, { count: 1, reset: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 5;
}

export const requireAuth = createMiddleware(async (c, next) => {
  const token = getCookie(c, COOKIE);
  if (!token) return c.json({ error: "unauthorized" }, 401);
  try {
    await verify(token, env.JWT_SECRET, "HS256");
  } catch {
    return c.json({ error: "unauthorized" }, 401);
  }
  await next();
});

const login = createRoute({
  method: "post",
  path: "/auth/login",
  tags: ["Auth"],
  summary: "Entrar com a senha do app",
  request: { body: jsonBody(loginSchema) },
  responses: {
    200: jsonContent(okSchema, "Login feito; cookie de sessão definido"),
    400: errorResponse("Dados inválidos"),
    401: errorResponse("Senha incorreta"),
    429: errorResponse("Muitas tentativas"),
  },
});

const logout = createRoute({
  method: "post",
  path: "/auth/logout",
  tags: ["Auth"],
  summary: "Sair",
  responses: { 200: jsonContent(okSchema, "Sessão encerrada") },
});

const me = createRoute({
  method: "get",
  path: "/auth/me",
  tags: ["Auth"],
  summary: "Verifica se a sessão é válida",
  ...protectedRoute,
  responses: {
    200: jsonContent(okSchema, "Autenticado"),
    401: errorResponse("Não autenticado"),
  },
});

export const authRoutes = createRouter();
authRoutes.use("/auth/me", requireAuth);
authRoutes
  .openapi(login, async (c) => {
    const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    if (limited(ip)) return c.json({ error: "too_many_attempts" }, 429);

    const { password } = c.req.valid("json");
    if (!safeEqual(password, env.APP_PASSWORD)) {
      return c.json({ error: "invalid_password" }, 401);
    }

    const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
    const token = await sign({ sub: "app", exp }, env.JWT_SECRET, "HS256");
    setCookie(c, COOKIE, token, {
      httpOnly: true,
      secure: isProd,
      sameSite: "Lax",
      path: "/",
      maxAge: MAX_AGE,
    });
    return c.json({ ok: true as const }, 200);
  })
  .openapi(logout, (c) => {
    deleteCookie(c, COOKIE, { path: "/" });
    return c.json({ ok: true as const }, 200);
  })
  .openapi(me, (c) => c.json({ ok: true as const }, 200));

