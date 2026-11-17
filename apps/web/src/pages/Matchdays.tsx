import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { MatchdaySummary } from "@fut-casas/shared";
import { ApiError, listMatchdays } from "../api";
import { BallLoader } from "../components/BallLoader";
import { BottomNav } from "../components/BottomNav";
import { CalendarIcon, GoalIcon, PinIcon, PlusIcon } from "../components/icons";
import { GroupTitle } from "../components/GroupTitle";
import { MatchdayCard } from "../components/MatchdayCard";
import { ScreenHeader } from "../components/ScreenHeader";
import { Tile } from "../components/Tile";
import { formatAverage, monthKey, monthTitle, plural } from "../lib/format";

const ALL = "all";

function summarize(matchdays: MatchdaySummary[]) {
  const games = matchdays.length;
  const goals = matchdays.reduce((sum, m) => sum + m.totalGoals, 0);

  // Locais em ordem de jogos (empate: o primeiro da lista, que é o mais recente).
  const byLocation = new Map<number, { name: string; games: number }>();
  for (const m of matchdays) {
    const entry = byLocation.get(m.location.id) ?? { name: m.location.name, games: 0 };
    entry.games += 1;
    byLocation.set(m.location.id, entry);
  }
  const locations = [...byLocation.entries()]
    .map(([id, v]) => ({ id, ...v }))
    .sort((a, b) => b.games - a.games);

  return { games, average: games ? goals / games : 0, locations, topLocation: locations[0] };
}

export function Matchdays() {
  const { data, error, isPending } = useQuery({ queryKey: ["matchdays"], queryFn: listMatchdays });
  const [filter, setFilter] = useState<string>(ALL);

  const matchdays = data ?? [];
  // Só pode haver uma pelada em andamento: enquanto ela não for finalizada, não se cria outra.
  const inProgress = matchdays.find((m) => !m.finalized);
  const summary = useMemo(() => summarize(matchdays), [matchdays]);
  const groups = useMemo(() => {
    const visible = filter === ALL ? matchdays : matchdays.filter((m) => String(m.location.id) === filter);
    const map = new Map<string, MatchdaySummary[]>();
    for (const m of visible) {
      const key = monthKey(m.date);
      map.set(key, [...(map.get(key) ?? []), m]);
    }
    return [...map.values()];
  }, [matchdays, filter]);

  if (error instanceof ApiError && error.status === 401) return <Navigate to="/login" replace />;

  return (
    <div className="screen">
      <main className="page page--nav">
        <ScreenHeader
          title="Peladas"
          subtitle="Histórico de jogos"
          action={
            inProgress ? (
              <Link to={`/peladas/${inProgress.id}`} className="btn-primary">
                Pelada em andamento
              </Link>
            ) : (
              <Link to="/peladas/nova" className="btn-primary">
                <PlusIcon size={18} />
                Nova pelada
              </Link>
            )
          }
        />

        {isPending && <BallLoader label="Carregando peladas…" />}
        {error && !(error instanceof ApiError && error.status === 401) && (
          <p className="card-message" role="alert">
            Não foi possível carregar as peladas. Tente novamente.
          </p>
        )}

        {data && (
          <>
            <section className="tiles" aria-label="Resumo">
              <Tile icon={<CalendarIcon size={22} />} value={String(summary.games)} label="Número de jogos" />
              <Tile
                icon={<PinIcon size={22} />}
                value={summary.topLocation?.name ?? "Sem partidas ainda"}
                textValue
                label={
                  summary.topLocation ? (
                    <>
                      Arena mais jogada <strong>({plural(summary.topLocation.games, "jogo", "jogos")})</strong>
                    </>
                  ) : (
                    "Arena mais jogada"
                  )
                }
              />
              <Tile
                icon={<GoalIcon size={22} />}
                value={summary.games ? formatAverage(summary.average) : "0"}
                label="Média de gols por fut"
              />
            </section>

            {matchdays.length === 0 && <p className="card-message">Nenhuma pelada registrada ainda.</p>}

            {matchdays.length > 0 && (
              <>
                <div className="chips" role="group" aria-label="Filtrar por local">
                  <button type="button" className="chip" aria-pressed={filter === ALL} onClick={() => setFilter(ALL)}>
                    Todos
                  </button>
                  {summary.locations.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      className="chip"
                      aria-pressed={filter === String(l.id)}
                      onClick={() => setFilter(String(l.id))}
                    >
                      {l.name}
                    </button>
                  ))}
                </div>

                <div className="groups">
                  {groups.map((items) => (
                    <section className="group" key={monthKey(items[0]!.date)}>
                      <GroupTitle name={monthTitle(items[0]!.date)} count={plural(items.length, "pelada", "peladas")} />
                      <ul className="list">
                        {items.map((m) => (
                          <li key={m.id}>
                            <MatchdayCard matchday={m} />
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
