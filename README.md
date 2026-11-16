# fut-casas

Monorepo pnpm: React + Vite (`apps/web`), Hono + Prisma (`apps/api`), tipos/schemas Zod (`packages/shared`). Deploy no Render, banco no Supabase.

## Desenvolvimento
```sh
cp .env.example apps/api/.env   # preencha DATABASE_URL, DIRECT_URL, APP_PASSWORD, JWT_SECRET
pnpm install
pnpm --filter @fut-casas/api exec prisma migrate dev
pnpm dev                        # web :5173 (proxy /api -> :3000), api :3000
```

## Deploy (Render)
`render.yaml` define a API (Web Service) e o web (Static Site). Após o primeiro deploy, ajuste o `destination` da rewrite `/api/*` para a URL real da API. As migrations rodam no build da API (`prisma migrate deploy`).
