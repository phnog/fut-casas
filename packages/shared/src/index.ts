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

// Player
export const playerSchema = z.object({ id, name: z.string() }).meta({ id: "Player" });
export const playerInputSchema = z.object({ name: z.string().trim().min(1).max(80) });
export type Player = z.infer<typeof playerSchema>;
export type PlayerInput = z.infer<typeof playerInputSchema>;

// Location
export const locationSchema = z.object({ id, name: z.string() }).meta({ id: "Location" });
export const locationInputSchema = z.object({ name: z.string().trim().min(1).max(80) });
export type Location = z.infer<typeof locationSchema>;
export type LocationInput = z.infer<typeof locationInputSchema>;

// Stats de um jogador em um dia
export const statsSchema = z.object({
  playerId: id,
  playerName: z.string(),
  goals: z.number().int(),
  assists: z.number().int(),
  cleanSheets: z.number().int(),
  rating: rating.nullable(),
  isMvp: z.boolean(),
  isTopScorer: z.boolean(),
  isTopAssist: z.boolean(),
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
export type Stats = z.infer<typeof statsSchema>;
export type StatsUpdate = z.infer<typeof statsUpdateSchema>;

// Matchday (dia de jogo)
export const matchdaySummarySchema = z.object({
  id,
  date: dateOnly,
  location: locationSchema,
  rating: rating.nullable(),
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
  .object({ date: dateOnly, locationId: id, rating: rating.nullable() })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "informe ao menos um campo");
export type MatchdaySummary = z.infer<typeof matchdaySummarySchema>;
export type MatchdayDetail = z.infer<typeof matchdayDetailSchema>;
export type MatchdayCreate = z.infer<typeof matchdayCreateSchema>;
export type MatchdayUpdate = z.infer<typeof matchdayUpdateSchema>;
