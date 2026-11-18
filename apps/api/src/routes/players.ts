import { createRoute, z } from "@hono/zod-openapi";
import {
  calcPoints,
  formatPersonName,
  idParamSchema,
  playerDetailSchema,
  playerInputSchema,
  playerSchema,
  playerWithTotalsSchema,
  type PlayerDetail,
} from "@fut-casas/shared";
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
  summary: "Lista os jogadores, com MVPs, gols e assistências dos dias finalizados",
  ...protectedRoute,
  responses: {
    200: jsonContent(z.array(playerWithTotalsSchema), "Jogadores em ordem alfabética"),
    401: commonErrors[401],
  },
});

const detail = createRoute({
  method: "get",
  path: "/players/{id}/stats",
  tags: ["Players"],
  summary: "Totais e histórico de dias finalizados de um jogador",
  ...protectedRoute,
  request: { params: idParamSchema },
  responses: {
    200: jsonContent(playerDetailSchema, "Totais e histórico, do dia mais recente ao mais antigo"),
    401: commonErrors[401],
    404: errorResponse("Jogador não encontrado"),
  },
});

// Só dias finalizados contam: antes disso MVP e destaques ainda não foram definidos.
const finalizedOnly = { matchday: { finalizedAt: { not: null } } };
const totalsOf = (stats: { goals: number; assists: number; isMvp: boolean }[]) => ({
  mvps: stats.filter((s) => s.isMvp).length,
  goals: stats.reduce((sum, s) => sum + s.goals, 0),
  assists: stats.reduce((sum, s) => sum + s.assists, 0),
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
    const players = await prisma.player.findMany({
      orderBy: { name: "asc" },
      include: { stats: { where: finalizedOnly } },
    });
    return c.json(
      players.map(({ stats, ...p }) => ({ ...p, ...totalsOf(stats) })),
      200,
    );
  })
  .openapi(detail, async (c) => {
    const { id } = c.req.valid("param");
    const player = await prisma.player.findUnique({
      where: { id },
      include: {
        stats: {
          where: finalizedOnly,
          include: { matchday: { include: { location: true } } },
          orderBy: [{ matchday: { date: "desc" } }, { matchdayId: "desc" }],
        },
      },
    });
    if (!player) return c.json({ error: "not_found" }, 404);
    const body: PlayerDetail = {
      player: { id: player.id, name: player.name },
      totals: { ...totalsOf(player.stats), matchdays: player.stats.length },
      history: player.stats.map((s) => ({
        matchdayId: s.matchdayId,
        date: s.matchday.date.toISOString().slice(0, 10),
        location: s.matchday.location,
        matchesPlayed: s.matchesPlayed,
        points: calcPoints(s),
        goals: s.goals,
        assists: s.assists,
        isMvp: s.isMvp,
        isTopScorer: s.isTopScorer,
        isTopAssist: s.isTopAssist,
        isBagre: s.isBagre,
      })),
    };
    return c.json(body, 200);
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
