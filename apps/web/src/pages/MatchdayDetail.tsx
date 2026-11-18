import { useState } from "react";
import type { MatchdayDetail as MatchdayData } from "@fut-casas/shared";
import { Link, Navigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, finishMatch, getMatchday, registerGoal } from "../api";
import { BallLoader } from "../components/BallLoader";
import { AddDayPlayer } from "../components/AddDayPlayer";
import { DaySummary } from "../components/DaySummary";
import { FinalizeDay } from "../components/FinalizeDay";
import { SharePdfButton } from "../components/SharePdfButton";
import { MatchPanel, type Keepers, type Team } from "../components/MatchPanel";
import { ArrowLeftIcon, BootIcon, ClocheIcon, FishIcon, GloveIcon, PinIcon, StarIcon } from "../components/icons";
import { ScreenHeader } from "../components/ScreenHeader";
import { SearchInput } from "../components/SearchInput";
import { POINTS } from "@fut-casas/shared";
import { usePersistentState } from "../lib/usePersistentState";
import { formatPoints, initials, matchesName, plural, ranking } from "../lib/format";

const longDate = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

export function MatchdayDetail() {
  const id = Number(useParams().id);
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  // Quem está em quadra é estado da tela; gols, assistências e partidas vêm do banco.
  const [onCourt, setOnCourt] = usePersistentState<Record<number, Team>>(`match:${id}:onCourt`, {});
  const [keepers, setKeepers] = usePersistentState<Keepers>(`match:${id}:keepers`, { A: null, B: null });
  const save = {
    onSuccess: (detail: MatchdayData) => {
      queryClient.setQueryData(["matchday", id], detail);
      // Gol e fim de partida podem ser enviados quase juntos: recarrega para ficar com o estado final.
      void queryClient.invalidateQueries({ queryKey: ["matchday", id] });
      void queryClient.invalidateQueries({ queryKey: ["matchdays"] });
    },
  };
  const goal = useMutation({
    mutationFn: ({ scorerId, assistId }: { scorerId: number; assistId: number | null }) =>
      registerGoal(id, scorerId, assistId),
    ...save,
  });
  const endMatch = useMutation({
    mutationFn: ({ playerIds, cleanSheetIds }: { playerIds: number[]; cleanSheetIds: number[] }) =>
      finishMatch(id, playerIds, cleanSheetIds),
    ...save,
  });
  const { data, error, isPending } = useQuery({
    queryKey: ["matchday", id],
    queryFn: () => getMatchday(id),
    enabled: Number.isInteger(id) && id > 0,
  });
  if (error instanceof ApiError && error.status === 401) return <Navigate to="/login" replace />;
  if (!Number.isInteger(id) || id <= 0) return <Navigate to="/" replace />;

  return (
    <div className="screen">
      <main className="page">
        <ScreenHeader
          title={data?.location.name ?? "Pelada"}
          subtitle={data ? longDate.format(new Date(`${data.date}T00:00:00Z`)) : "Carregando…"}
          icon={<PinIcon size={30} />}
        />
        <Link to="/" className="back-link">
          <ArrowLeftIcon size={18} />
          Voltar para as peladas
        </Link>
        {isPending && <BallLoader label="Carregando pelada…" />}
        {error && (
          <p className="card-message" role="alert">
            {error instanceof ApiError && error.status === 404
              ? "Pelada não encontrada."
              : "Não foi possível carregar a pelada. Tente novamente."}
          </p>
        )}
        {data && (
          <>
            <p className={data.finalized ? "status" : "status status--live"}>
              {data.finalized ? "Finalizada" : "Em andamento"}
            </p>
            {data.finalized && <SharePdfButton matchday={data} />}
            {data.finalized && <DaySummary matchday={data} />}
            {(goal.isError || endMatch.isError) && (
              <p className="card-message" role="alert">
                Não foi possível salvar. Confira a conexão e tente de novo.
              </p>
            )}
            {!data.finalized && (
              <MatchPanel
                matchdayId={data.id}
                players={data.stats}
                keepers={keepers}
                onKeepers={setKeepers}
                onStart={setOnCourt}
                onEnd={(cleanSheetIds) => {
                  endMatch.mutate({
                    playerIds: Object.keys(onCourt).map(Number),
                    cleanSheetIds,
                  });
                  setOnCourt({});
                  setKeepers({ A: null, B: null });
                }}
                onGoal={(scorerId, assistId) => goal.mutate({ scorerId, assistId })}
              />
            )}
            {data.stats.length === 0 ? (
              <p className="card-message">
                Nenhum jogador nesta pelada · {plural(data.matchesPlayed, "partida", "partidas")}
              </p>
            ) : (
              <>
                <SearchInput count={data.stats.length} value={query} onChange={setQuery} />
                {!data.stats.some((s) => matchesName(s.playerName, query)) && (
                  <p className="card-message">Nenhum jogador encontrado.</p>
                )}
                <ul className="list">
                  {(data.finalized ? ranking(data.stats) : data.stats)
                    .filter((s) => matchesName(s.playerName, query))
                    .map((s) => (
                      <li key={s.playerId} className="row-card">
                        <span className="avatar" aria-hidden="true">
                          {initials(s.playerName)}
                        </span>
                        <span className="row-card__who">
                          <span className="row-card__name">
                            {s.playerName}
                            {data.finalized && (
                              <span className="badges">
                                {s.isMvp && <StarIcon size={16} aria-label="MVP" role="img" />}
                                {s.isTopScorer && <BootIcon size={16} aria-label="Artilheiro" role="img" />}
                                {s.isTopAssist && <ClocheIcon size={16} aria-label="Garçom" role="img" />}
                                {s.isBagre && <FishIcon size={16} aria-label="Bagre" role="img" />}
                              </span>
                            )}
                          </span>
                          {onCourt[s.playerId] && (
                            <span className="row-card__sub">
                              <span className="team-tag">
                                Time {onCourt[s.playerId]}
                                {keepers[onCourt[s.playerId]!] === s.playerId && (
                                  <GloveIcon size={13} aria-label="Goleiro" role="img" />
                                )}
                              </span>
                            </span>
                          )}
                        </span>
                        <span className="row-card__stats">
                          <span>
                            {s.goals} G · {s.assists} A · {s.matchesPlayed} P · {s.cleanSheets} CS
                          </span>
                          {data.finalized && <strong className="row-card__points">{formatPoints(s.points)} pts</strong>}
                        </span>
                      </li>
                    ))}
                </ul>
              </>
            )}
            {!data.finalized && <AddDayPlayer matchday={data} />}
            {!data.finalized && (
              <section className="form-card finish-card" aria-label="Finalizar dia">
                <FinalizeDay matchdayId={data.id} />
              </section>
            )}
            {data.finalized && (
            <section className="form-card legend" aria-label="Legenda da pontuação">
              <p className="match__title">Legenda</p>
              <dl>
                <dt>G</dt>
                <dd>Gol · {formatPoints(POINTS.goal)} pt</dd>
                <dt>A</dt>
                <dd>Assistência · {formatPoints(POINTS.assist)} pt</dd>
                <dt>G+A</dt>
                <dd>Bônus só para quem fez gol e assistência · +{formatPoints(POINTS.goalAssistBonus)} pt cada</dd>
                <dt>CS</dt>
                <dd>Clean sheet · {formatPoints(POINTS.cleanSheet)} pt</dd>
                <dt>P</dt>
                <dd>Partidas jogadas · não pontua</dd>
                <dt>pts</dt>
                <dd>Pontuação total. O MVP é quem tem a maior ao finalizar o dia; o bagre, a menor.</dd>
              </dl>
            </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
