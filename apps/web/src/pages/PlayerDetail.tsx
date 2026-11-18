import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ApiError, getPlayer } from "../api";
import { BallLoader } from "../components/BallLoader";
import { BottomNav } from "../components/BottomNav";
import { GroupTitle } from "../components/GroupTitle";
import {
  ArrowLeftIcon,
  BallIcon,
  BootIcon,
  CalendarIcon,
  ClocheIcon,
  FishIcon,
  PersonIcon,
  PinIcon,
  StarIcon,
  TrophyIcon,
} from "../components/icons";
import { ScreenHeader } from "../components/ScreenHeader";
import { Tile } from "../components/Tile";
import { dateParts, formatPoints, plural } from "../lib/format";

export function PlayerDetail() {
  const id = Number(useParams().id);
  const [filter, setFilter] = useState("all");
  const valid = Number.isInteger(id) && id > 0;
  const { data, error, isPending } = useQuery({
    queryKey: ["player", id],
    queryFn: () => getPlayer(id),
    enabled: valid,
  });
  if (error instanceof ApiError && error.status === 401) return <Navigate to="/login" replace />;
  if (!valid) return <Navigate to="/jogadores" replace />;

  // Locais em que ele jogou, na ordem do histórico (mais recente primeiro); os totais seguem o filtro.
  const locations = new Map((data?.history ?? []).map((h) => [h.location.id, h.location.name]));
  const history = (data?.history ?? []).filter((h) => filter === "all" || String(h.location.id) === filter);
  const totals = {
    mvps: history.filter((h) => h.isMvp).length,
    goals: history.reduce((sum, h) => sum + h.goals, 0),
    assists: history.reduce((sum, h) => sum + h.assists, 0),
    matchdays: history.length,
    bagres: history.filter((h) => h.isBagre).length,
    points: history.reduce((sum, h) => sum + h.points, 0),
  };

  const average = totals.matchdays > 0 ? totals.points / totals.matchdays : 0;

  return (
    <div className="screen">
      <main className="page page--nav">
        <ScreenHeader
          title={data?.player.name ?? "Jogador"}
          subtitle={data ? `${plural(data.totals.matchdays, "pelada", "peladas")} jogadas` : "Carregando…"}
          icon={<PersonIcon size={30} />}
        />
        <Link to="/jogadores" className="back-link">
          <ArrowLeftIcon size={18} />
          Voltar para os jogadores
        </Link>
        {isPending && <BallLoader label="Carregando jogador…" />}
        {error && (
          <p className="card-message" role="alert">
            {error instanceof ApiError && error.status === 404
              ? "Jogador não encontrado."
              : "Não foi possível carregar o jogador. Tente novamente."}
          </p>
        )}
        {data && (
          <>
            <section className="tiles tiles--six" aria-label="Totais do jogador">
              <Tile icon={<StarIcon size={22} />} title="MVPs" value={String(totals.mvps)} />
              <Tile icon={<FishIcon size={22} />} title="Bagres" value={String(totals.bagres)} />
              <Tile icon={<BallIcon size={22} />} title="Gols" value={String(totals.goals)} />
              <Tile icon={<ClocheIcon size={22} />} title="Assistências" value={String(totals.assists)} />
              <Tile icon={<TrophyIcon size={22} />} title="Média de pts" value={formatPoints(average)} />
              <Tile icon={<CalendarIcon size={22} />} title="Peladas" value={String(totals.matchdays)} />
            </section>

            <GroupTitle name="Histórico" count={plural(history.length, "dia", "dias")} />
            {locations.size > 1 && (
              <div className="chips" role="group" aria-label="Filtrar por estádio">
                <button type="button" className="chip" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
                  Todos
                </button>
                {[...locations].map(([locationId, name]) => (
                  <button
                    key={locationId}
                    type="button"
                    className="chip"
                    aria-pressed={filter === String(locationId)}
                    onClick={() => setFilter(String(locationId))}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
            {history.length === 0 && <p className="card-message">Ainda não jogou nenhuma pelada finalizada.</p>}
            <ul className="list">
              {history.map((h) => {
                const { weekday, day, month } = dateParts(h.date);
                return (
                  <li key={h.matchdayId}>
                    <article className="card">
                      <div className="card__top">
                        <div className="date-block">
                          <span>{weekday}</span>
                          <span className="date-block__day">{day}</span>
                          <span>{month}</span>
                        </div>
                        <div className="card__info">
                          <div className="card__place">
                            <PinIcon size={18} />
                            <Link to={`/peladas/${h.matchdayId}`} className="card__stretched">
                              {h.location.name}
                            </Link>
                          </div>
                          <div className="card__count">
                            <BallIcon size={18} />
                            <span>{plural(h.matchesPlayed, "partida", "partidas")}</span>
                          </div>
                          <div className="card__count">
                            <span>
                              {plural(h.goals, "gol", "gols")} · {plural(h.assists, "assistência", "assistências")}
                            </span>
                          </div>
                        </div>
                        <div className="history__side">
                          <strong>{formatPoints(h.points)} pts</strong>
                          {(h.isMvp || h.isTopScorer || h.isTopAssist || h.isBagre) && (
                            <span className="badges">
                              {h.isMvp && <StarIcon size={18} aria-label="MVP" role="img" />}
                              {h.isTopScorer && <BootIcon size={18} aria-label="Artilheiro" role="img" />}
                              {h.isTopAssist && <ClocheIcon size={18} aria-label="Garçom" role="img" />}
                              {h.isBagre && <FishIcon size={18} aria-label="Bagre" role="img" />}
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
