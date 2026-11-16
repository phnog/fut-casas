import { createRoute, z } from "@hono/zod-openapi";
import {
  addPlayerToMatchdaySchema,
  idParamSchema,
  matchdayCreateSchema,
  matchdayDetailSchema,
  matchdaySummarySchema,
  matchdayUpdateSchema,
  statsParamSchema,
  statsSchema,
  statsUpdateSchema,
  type MatchdayDetail,
  type MatchdaySummary,
  type Stats,
} from "@fut-casas/shared";
import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../db.js";
import { commonErrors, createRouter, errorResponse, jsonBody, jsonContent, protectedRoute } from "../lib/openapi.js";

const detailInclude = {
  location: true,
  stats: { include: { player: true }, orderBy: { player: { name: "asc" } } },
} satisfies Prisma.MatchdayInclude;
// A lista usa o mesmo include: precisa dos gols e dos MVPs de cada dia.
const summaryInclude = detailInclude;

type DetailRow = Prisma.MatchdayGetPayload<{ include: typeof detailInclude }>;
type SummaryRow = DetailRow;
type StatsRow = DetailRow["stats"][number];

const toNumber = (d: Prisma.Decimal | null) => (d === null ? null : Number(d));

const toSummary = (m: SummaryRow): MatchdaySummary => ({
  id: m.id,
  date: m.date.toISOString().slice(0, 10),
  location: m.location,
  rating: toNumber(m.rating),
  playersCount: m.stats.length,
  totalGoals: m.stats.reduce((sum, s) => sum + s.goals, 0),
  mvps: m.stats.filter((s) => s.isMvp).map((s) => s.player),
  finalized: m.finalizedAt !== null,
  finalizedAt: m.finalizedAt?.toISOString() ?? null,
});

const toStats = (s: StatsRow): Stats => ({
  playerId: s.playerId,
  playerName: s.player.name,
  goals: s.goals,
  assists: s.assists,
  cleanSheets: s.cleanSheets,
  rating: toNumber(s.rating),
  isMvp: s.isMvp,
  isTopScorer: s.isTopScorer,
  isTopAssist: s.isTopAssist,
});

const toDetail = (m: DetailRow): MatchdayDetail => ({ ...toSummary(m), stats: m.stats.map(toStats) });

// "2026-02-31" passa na regex mas não é uma data real.
const parseDate = (value: string) => {
  const d = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value ? null : d;
};

const notFound = errorResponse("Dia de jogo não encontrado");
const finalized = errorResponse("Dia já finalizado; alterações bloqueadas");

const list = createRoute({
  method: "get",
  path: "/matchdays",
  tags: ["Matchdays"],
  summary: "Lista os dias de jogo, do mais recente ao mais antigo",
  ...protectedRoute,
  responses: { 200: jsonContent(z.array(matchdaySummarySchema), "Dias de jogo"), 401: commonErrors[401] },
});

const create = createRoute({
  method: "post",
  path: "/matchdays",
  tags: ["Matchdays"],
  summary: "Cria um dia de jogo",
  ...protectedRoute,
  request: { body: jsonBody(matchdayCreateSchema) },
  responses: {
    201: jsonContent(matchdaySummarySchema, "Dia criado"),
    ...commonErrors,
    404: errorResponse("Local não encontrado"),
  },
});

const get = createRoute({
  method: "get",
  path: "/matchdays/{id}",
  tags: ["Matchdays"],
  summary: "Detalhe do dia, com as estatísticas dos jogadores",
  ...protectedRoute,
  request: { params: idParamSchema },
  responses: { 200: jsonContent(matchdayDetailSchema, "Dia de jogo"), 401: commonErrors[401], 404: notFound },
});

const update = createRoute({
  method: "patch",
  path: "/matchdays/{id}",
  tags: ["Matchdays"],
  summary: "Atualiza data, local ou nota do dia",
  ...protectedRoute,
  request: { params: idParamSchema, body: jsonBody(matchdayUpdateSchema) },
  responses: {
    200: jsonContent(matchdaySummarySchema, "Dia atualizado"),
    ...commonErrors,
    404: errorResponse("Dia ou local não encontrado"),
    409: finalized,
  },
});

const addPlayer = createRoute({
  method: "post",
  path: "/matchdays/{id}/stats",
  tags: ["Stats"],
  summary: "Adiciona um jogador ao dia",
  ...protectedRoute,
  request: { params: idParamSchema, body: jsonBody(addPlayerToMatchdaySchema) },
  responses: {
    201: jsonContent(statsSchema, "Jogador adicionado, com estatísticas zeradas"),
    ...commonErrors,
    404: errorResponse("Dia ou jogador não encontrado"),
    409: errorResponse("Dia finalizado ou jogador já está no dia"),
  },
});

const updateStats = createRoute({
  method: "patch",
  path: "/matchdays/{id}/stats/{playerId}",
  tags: ["Stats"],
  summary: "Atualiza gols, assistências, clean sheets, nota ou MVP de um jogador no dia",
  ...protectedRoute,
  request: { params: statsParamSchema, body: jsonBody(statsUpdateSchema) },
  responses: {
    200: jsonContent(statsSchema, "Estatísticas atualizadas"),
    ...commonErrors,
    404: errorResponse("Jogador não está neste dia"),
    409: finalized,
  },
});

const finalize = createRoute({
  method: "post",
  path: "/matchdays/{id}/finalize",
  tags: ["Matchdays"],
  summary: "Finaliza o fut: marca artilheiros e garçons e bloqueia alterações",
  description:
    "Marca como artilheiro quem tem o maior número de gols do dia (incluindo empates) e como garçom quem tem mais assistências. " +
    "Dias sem gols ou sem assistências não têm artilheiro/garçom. Depois disso o dia não aceita mais alterações.",
  ...protectedRoute,
  request: { params: idParamSchema },
  responses: {
    200: jsonContent(matchdayDetailSchema, "Dia finalizado"),
    401: commonErrors[401],
    404: notFound,
    409: finalized,
  },
});

export const matchdayRoutes = createRouter()
  .openapi(list, async (c) => {
    const rows = await prisma.matchday.findMany({
      include: summaryInclude,
      orderBy: [{ date: "desc" }, { id: "desc" }],
    });
    return c.json(rows.map(toSummary), 200);
  })
  .openapi(create, async (c) => {
    const body = c.req.valid("json");
    const date = parseDate(body.date);
    if (!date) return c.json({ error: "validation_error", message: "date: data inexistente" }, 400);
    if (!(await prisma.location.findUnique({ where: { id: body.locationId } }))) {
      return c.json({ error: "location_not_found" }, 404);
    }
    const row = await prisma.matchday.create({
      data: { date, locationId: body.locationId, rating: body.rating ?? null },
      include: summaryInclude,
    });
    return c.json(toSummary(row), 201);
  })
  .openapi(get, async (c) => {
    const { id } = c.req.valid("param");
    const row = await prisma.matchday.findUnique({ where: { id }, include: detailInclude });
    if (!row) return c.json({ error: "not_found" }, 404);
    return c.json(toDetail(row), 200);
  })
  .openapi(update, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const data: Prisma.MatchdayUncheckedUpdateInput = {};
    if (body.date !== undefined) {
      const date = parseDate(body.date);
      if (!date) return c.json({ error: "validation_error", message: "date: data inexistente" }, 400);
      data.date = date;
    }
    if (body.locationId !== undefined) {
      if (!(await prisma.location.findUnique({ where: { id: body.locationId } }))) {
        return c.json({ error: "location_not_found" }, 404);
      }
      data.locationId = body.locationId;
    }
    if (body.rating !== undefined) data.rating = body.rating;

    // updateMany com finalizedAt: null faz a checagem e a escrita atomicamente.
    const { count } = await prisma.matchday.updateMany({ where: { id, finalizedAt: null }, data });
    if (count === 0) {
      const exists = await prisma.matchday.findUnique({ where: { id } });
      return exists ? c.json({ error: "matchday_finalized" }, 409) : c.json({ error: "not_found" }, 404);
    }
    const row = await prisma.matchday.findUniqueOrThrow({ where: { id }, include: summaryInclude });
    return c.json(toSummary(row), 200);
  })
  .openapi(addPlayer, async (c) => {
    const { id } = c.req.valid("param");
    const { playerId } = c.req.valid("json");
    return prisma.$transaction(async (tx) => {
      const md = await tx.matchday.findUnique({ where: { id } });
      if (!md) return c.json({ error: "not_found" }, 404);
      if (md.finalizedAt) return c.json({ error: "matchday_finalized" }, 409);
      const player = await tx.player.findUnique({ where: { id: playerId } });
      if (!player) return c.json({ error: "player_not_found" }, 404);
      const dup = await tx.playerMatchdayStats.findUnique({
        where: { playerId_matchdayId: { playerId, matchdayId: id } },
      });
      if (dup) return c.json({ error: "player_already_in_matchday" }, 409);
      const row = await tx.playerMatchdayStats.create({
        data: { playerId, matchdayId: id },
        include: { player: true },
      });
      return c.json(toStats(row), 201);
    });
  })
  .openapi(updateStats, async (c) => {
    const { id, playerId } = c.req.valid("param");
    const body = c.req.valid("json");
    return prisma.$transaction(async (tx) => {
      const md = await tx.matchday.findUnique({ where: { id } });
      if (!md) return c.json({ error: "not_found" }, 404);
      if (md.finalizedAt) return c.json({ error: "matchday_finalized" }, 409);
      const existing = await tx.playerMatchdayStats.findUnique({
        where: { playerId_matchdayId: { playerId, matchdayId: id } },
      });
      if (!existing) return c.json({ error: "player_not_in_matchday" }, 404);
      const row = await tx.playerMatchdayStats.update({
        where: { playerId_matchdayId: { playerId, matchdayId: id } },
        data: body,
        include: { player: true },
      });
      return c.json(toStats(row), 200);
    });
  })
  .openapi(finalize, async (c) => {
    const { id } = c.req.valid("param");
    return prisma.$transaction(async (tx) => {
      // Garante que só uma chamada finaliza o dia.
      const { count } = await tx.matchday.updateMany({
        where: { id, finalizedAt: null },
        data: { finalizedAt: new Date() },
      });
      if (count === 0) {
        const exists = await tx.matchday.findUnique({ where: { id } });
        return exists ? c.json({ error: "matchday_finalized" }, 409) : c.json({ error: "not_found" }, 404);
      }

      const stats = await tx.playerMatchdayStats.findMany({ where: { matchdayId: id } });
      const maxGoals = Math.max(0, ...stats.map((s) => s.goals));
      const maxAssists = Math.max(0, ...stats.map((s) => s.assists));
      await tx.playerMatchdayStats.updateMany({
        where: { matchdayId: id },
        data: { isTopScorer: false, isTopAssist: false },
      });
      if (maxGoals > 0) {
        await tx.playerMatchdayStats.updateMany({
          where: { matchdayId: id, goals: maxGoals },
          data: { isTopScorer: true },
        });
      }
      if (maxAssists > 0) {
        await tx.playerMatchdayStats.updateMany({
          where: { matchdayId: id, assists: maxAssists },
          data: { isTopAssist: true },
        });
      }
      const row = await tx.matchday.findUniqueOrThrow({ where: { id }, include: detailInclude });
      return c.json(toDetail(row), 200);
    });
  });
