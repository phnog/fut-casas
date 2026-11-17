import { createRoute, z } from "@hono/zod-openapi";
import { formatPersonName, idParamSchema, playerInputSchema, playerSchema } from "@fut-casas/shared";
import { prisma } from "../db.js";
import { commonErrors, createRouter, errorResponse, jsonBody, jsonContent, protectedRoute } from "../lib/openapi.js";

// Nomes são únicos sem diferenciar maiúsculas/minúsculas.
const nameTaken = (name: string, exceptId?: number) =>
  prisma.player.findFirst({
    where: { name: { equals: name, mode: "insensitive" }, ...(exceptId ? { id: { not: exceptId } } : {}) },
  });

const list = createRoute({
  method: "get",
  path: "/players",
  tags: ["Players"],
  summary: "Lista os jogadores",
  ...protectedRoute,
  responses: { 200: jsonContent(z.array(playerSchema), "Jogadores em ordem alfabética"), 401: commonErrors[401] },
});

const create = createRoute({
  method: "post",
  path: "/players",
  tags: ["Players"],
  summary: "Cria um jogador",
  ...protectedRoute,
  request: { body: jsonBody(playerInputSchema) },
  responses: {
    201: jsonContent(playerSchema, "Jogador criado"),
    ...commonErrors,
    409: errorResponse("Já existe um jogador com esse nome"),
  },
});

const update = createRoute({
  method: "patch",
  path: "/players/{id}",
  tags: ["Players"],
  summary: "Renomeia um jogador",
  ...protectedRoute,
  request: { params: idParamSchema, body: jsonBody(playerInputSchema) },
  responses: {
    200: jsonContent(playerSchema, "Jogador atualizado"),
    ...commonErrors,
    404: errorResponse("Jogador não encontrado"),
    409: errorResponse("Já existe um jogador com esse nome"),
  },
});

export const playerRoutes = createRouter()
  .openapi(list, async (c) => {
    const players = await prisma.player.findMany({ orderBy: { name: "asc" } });
    return c.json(players, 200);
  })
  .openapi(create, async (c) => {
    const data = { name: formatPersonName(c.req.valid("json").name) };
    if (await nameTaken(data.name)) return c.json({ error: "name_already_exists" }, 409);
    const player = await prisma.player.create({ data });
    return c.json(player, 201);
  })
  .openapi(update, async (c) => {
    const { id } = c.req.valid("param");
    const found = await prisma.player.findUnique({ where: { id } });
    if (!found) return c.json({ error: "not_found" }, 404);
    const data = { name: formatPersonName(c.req.valid("json").name) };
    if (await nameTaken(data.name, id)) return c.json({ error: "name_already_exists" }, 409);
    const player = await prisma.player.update({ where: { id }, data });
    return c.json(player, 200);
  });
