import { Link } from "react-router-dom";
import type { MatchdaySummary } from "@fut-casas/shared";
import { FinalizeDay } from "./FinalizeDay";
import { dateParts, initials, plural } from "../lib/format";
import { BallIcon, PersonIcon, PinIcon } from "./icons";

export function MatchdayCard({ matchday }: { matchday: MatchdaySummary }) {
  const { weekday, day, month } = dateParts(matchday.date);
  return (
    <article className="card">
      <div className="card__top">
        <div className="date-block">
          <span>{weekday}</span>
          <span className="date-block__day">{day}</span>
          <span>{month}</span>
        </div>
        <div className="card__info">
          {!matchday.finalized && (
            <span className="live-badge">
              <span className="live-badge__dot" aria-hidden="true" />
              Em andamento
            </span>
          )}
          <div className="card__place">
            <PinIcon size={18} />
            <Link to={`/peladas/${matchday.id}`} className="card__stretched">
              {matchday.location.name}
            </Link>
          </div>
          {matchday.finalized ? (
            <>
              <div className="card__count">
                <PersonIcon size={18} />
                <span>{plural(matchday.playersCount, "jogador", "jogadores")}</span>
              </div>
              <div className="card__count">
                <BallIcon size={18} />
                <span>{plural(matchday.matchesPlayed, "partida", "partidas")}</span>
              </div>
            </>
          ) : (
            // Em andamento: uma linha só, com o botão de finalizar ao lado.
            <div className="card__row">
              <div className="card__count card__count--inline">
                <PersonIcon size={18} />
                <span>{plural(matchday.playersCount, "jogador", "jogadores")}</span>
                <BallIcon size={18} />
                <span>{plural(matchday.matchesPlayed, "partida", "partidas")}</span>
              </div>
              <FinalizeDay matchdayId={matchday.id} small />
            </div>
          )}
        </div>
      </div>
      {matchday.finalized && matchday.mvps.length > 0 && (
        <div className="mvp">
          {matchday.mvps.map((mvp) => (
            <div className="mvp__item" key={mvp.id}>
              <span className="avatar" aria-hidden="true">
                {initials(mvp.name)}
              </span>
              <span className="mvp__text">
                <span className="mvp__label">MVP do dia</span>
                <span className="mvp__name">{mvp.name}</span>
              </span>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
