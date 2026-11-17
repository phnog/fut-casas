import type {
  Location,
  LocationInput,
  LocationWithCount,
  MatchdayCreate,
  MatchdayDetail,
  MatchdaySummary,
  Player,
  PlayerDetail,
  PlayerInput,
  PlayerWithTotals,
  Stats,
} from "@fut-casas/shared";

export class ApiError extends Error {
  constructor(public status: number) {
    super(`HTTP ${status}`);
  }
}

export async function api<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new ApiError(res.status);
  return res.json() as Promise<T>;
}

const post = <T>(path: string, body: unknown) => api<T>(path, { method: "POST", body: JSON.stringify(body) });

export const listMatchdays = () => api<MatchdaySummary[]>("/matchdays");
export const getMatchday = (id: number) => api<MatchdayDetail>(`/matchdays/${id}`);
export const registerGoal = (matchdayId: number, scorerId: number, assistId: number | null) =>
  post<MatchdayDetail>(`/matchdays/${matchdayId}/goals`, { scorerId, assistId });
export const finishMatch = (matchdayId: number, playerIds: number[], cleanSheetIds: number[]) =>
  post<MatchdayDetail>(`/matchdays/${matchdayId}/matches`, { playerIds, cleanSheetIds });
export const finalizeMatchday = (id: number) => post<MatchdayDetail>(`/matchdays/${id}/finalize`, {});
export const createMatchday = (input: MatchdayCreate) => post<MatchdaySummary>("/matchdays", input);
export const addPlayerToMatchday = (matchdayId: number, playerId: number) =>
  post<Stats>(`/matchdays/${matchdayId}/stats`, { playerId });
export const listPlayers = () => api<PlayerWithTotals[]>("/players");
export const getPlayer = (id: number) => api<PlayerDetail>(`/players/${id}/stats`);
export const createPlayer = (input: PlayerInput) => post<Player>("/players", input);
export const listLocations = () => api<LocationWithCount[]>("/locations");
export const createLocation = (input: LocationInput) => post<Location>("/locations", input);
