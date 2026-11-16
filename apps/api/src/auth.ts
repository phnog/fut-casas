import { timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { sign, verify } from "hono/jwt";
import { createMiddleware } from "hono/factory";
import { zValidator } from "@hono/zod-validator";
import { loginSchema } from "@fut-casas/shared";
import { env } from "./env.js";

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

export const auth = new Hono()
  .post("/login", zValidator("json", loginSchema), async (c) => {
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
    return c.json({ ok: true });
  })
  .post("/logout", (c) => {
    deleteCookie(c, COOKIE, { path: "/" });
    return c.json({ ok: true });
  })
  .get("/me", requireAuth, (c) => c.json({ ok: true }));
