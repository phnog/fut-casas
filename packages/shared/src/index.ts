import { z } from "zod";

// ---------- Contrato da API: schemas compartilhados entre API e web ----------

const id = z.number().int().positive();
const rating = z.number().min(0).max(10).multipleOf(0.1);
const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use o formato YYYY-MM-DD");

export const idParamSchema = z.object({ id: z.coerce.number().int().positive() });
export const statsParamSchema = z.object({
  id: z.coerce.number().int().positive(),
  playerId: z.coerce.number().int().positive(),
});

export const errorSchema = z
  .object({ error: z.string(), message: z.string().optional() })
  .meta({ id: "Error" });

// Auth
export const loginSchema = z.object({ password: z.string().min(1) });
export type LoginInput = z.infer<typeof loginSchema>;
export const okSchema = z.object({ ok: z.literal(true) });

// Nome de pessoa: espaços repetidos viram um só e cada palavra começa com maiúscula ("joão  DA silva" → "João Da Silva").
export const formatPersonName = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toLocaleUpperCase("pt-BR") + w.slice(1).toLocaleLowerCase("pt-BR"))
    .join(" ");

// Player
export const playerSchema = z.object({ id, name: z.string() }).meta({ id: "Player" });
export const playerInputSchema = z.object({ name: z.string().trim().min(1).max(80) });
// Totais de um jogador somando só os dias já finalizados.
const playerTotals = { mvps: z.number().int(), goals: z.number().int(), assists: z.number().int() };
export const playerWithTotalsSchema = playerSchema.extend(playerTotals).meta({ id: "PlayerWithTotals" });
export type Player = z.infer<typeof playerSchema>;
export type PlayerWithTotals = z.infer<typeof playerWithTotalsSchema>;
export type PlayerInput = z.infer<typeof playerInputSchema>;

// Location
export const locationSchema = z.object({ id, name: z.string() }).meta({ id: "Location" });
// Dias finalizados jogados no local.
export const locationWithCountSchema = locationSchema
  .extend({ matchdays: z.number().int() })
  .meta({ id: "LocationWithCount" });
export const locationInputSchema = z.object({ name: z.string().trim().min(1).max(80) });
export type Location = z.infer<typeof locationSchema>;
export type LocationWithCount = z.infer<typeof locationWithCountSchema>;
export type LocationInput = z.infer<typeof locationInputSchema>;

// Pontuação por jogador: gol, assistência, bônus por (gol + assistência), só para quem fez ao menos um gol e uma assistência, e clean sheet.
export const POINTS = { goal: 1, assist: 0.8, goalAssistBonus: 0.15, cleanSheet: 1.5 } as const;
export const calcPoints = (s: { goals: number; assists: number; cleanSheets: number }) =>
  Math.round(
    (s.goals * POINTS.goal +
      s.assists * POINTS.assist +
      (s.goals > 0 && s.assists > 0 ? (s.goals + s.assists) * POINTS.goalAssistBonus : 0) +
      s.cleanSheets * POINTS.cleanSheet) *
      100,
  ) / 100;

// Stats de um jogador em um dia
export const statsSchema = z.object({
  playerId: id,
  playerName: z.string(),
  goals: z.number().int(),
  assists: z.number().int(),
  cleanSheets: z.number().int(),
  matchesPlayed: z.number().int(),
  points: z.number(),
  rating: rating.nullable(),
  isMvp: z.boolean(),
  isTopScorer: z.boolean(),
  isTopAssist: z.boolean(),
  isBagre: z.boolean(),
}).meta({ id: "Stats" });
export const addPlayerToMatchdaySchema = z.object({ playerId: id });
export const statsUpdateSchema = z
  .object({
    goals: z.number().int().min(0),
    assists: z.number().int().min(0),
    cleanSheets: z.number().int().min(0),
    rating: rating.nullable(),
    isMvp: z.boolean(),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "informe ao menos um campo");
// Eventos de uma partida em andamento: ambos somam no banco de forma atômica.
export const goalCreateSchema = z
  .object({ scorerId: id, assistId: id.nullable() })
  .refine((v) => v.assistId !== v.scorerId, "o autor do gol não pode dar a assistência");
export const matchFinishSchema = z
  .object({ playerIds: z.array(id).min(1), cleanSheetIds: z.array(id).default([]) })
  .refine((v) => v.cleanSheetIds.every((x) => v.playerIds.includes(x)), "clean sheet só para quem jogou a partida");
export type GoalCreate = z.infer<typeof goalCreateSchema>;
export type MatchFinish = z.infer<typeof matchFinishSchema>;
export type Stats = z.infer<typeof statsSchema>;
export type StatsUpdate = z.infer<typeof statsUpdateSchema>;

// Matchday (dia de jogo)
export const matchdaySummarySchema = z.object({
  id,
  date: dateOnly,
  location: locationSchema,
  rating: rating.nullable(),
  matchesPlayed: z.number().int().min(0),
  playersCount: z.number().int(),
  totalGoals: z.number().int(),
  mvps: z.array(playerSchema),
  finalized: z.boolean(),
  finalizedAt: z.string().datetime().nullable(),
}).meta({ id: "MatchdaySummary" });
export const matchdayDetailSchema = matchdaySummarySchema.extend({
  stats: z.array(statsSchema),
}).meta({ id: "MatchdayDetail" });
export const matchdayCreateSchema = z.object({
  date: dateOnly,
  locationId: id,
  rating: rating.nullable().optional(),
});
export const matchdayUpdateSchema = z
  .object({ date: dateOnly, locationId: id, rating: rating.nullable(), matchesPlayed: z.number().int().min(0) })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "informe ao menos um campo");
export type MatchdaySummary = z.infer<typeof matchdaySummarySchema>;
export type MatchdayDetail = z.infer<typeof matchdayDetailSchema>;
export type MatchdayCreate = z.infer<typeof matchdayCreateSchema>;
export type MatchdayUpdate = z.infer<typeof matchdayUpdateSchema>;

// Histórico de um jogador: um item por dia finalizado em que ele jogou.
export const playerHistoryItemSchema = z
  .object({
    matchdayId: id,
    date: dateOnly,
    location: locationSchema,
    matchesPlayed: z.number().int(),
    points: z.number(),
    goals: z.number().int(),
    assists: z.number().int(),
    isMvp: z.boolean(),
    isTopScorer: z.boolean(),
    isTopAssist: z.boolean(),
    isBagre: z.boolean(),
  })
  .meta({ id: "PlayerHistoryItem" });
export const playerDetailSchema = z
  .object({
    player: playerSchema,
    totals: z.object({ ...playerTotals, matchdays: z.number().int() }),
    history: z.array(playerHistoryItemSchema),
  })
  .meta({ id: "PlayerDetail" });
export type PlayerHistoryItem = z.infer<typeof playerHistoryItemSchema>;
export type PlayerDetail = z.infer<typeof playerDetailSchema>;
