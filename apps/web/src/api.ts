import type { Location, LocationInput, MatchdaySummary, Player, PlayerInput } from "@fut-casas/shared";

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
export const listPlayers = () => api<Player[]>("/players");
export const createPlayer = (input: PlayerInput) => post<Player>("/players", input);
export const listLocations = () => api<Location[]>("/locations");
export const createLocation = (input: LocationInput) => post<Location>("/locations", input);
