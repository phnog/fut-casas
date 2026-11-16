import type { MatchdaySummary } from "@fut-casas/shared";
import { dateParts, initials, plural } from "../lib/format";
import { PersonIcon, PinIcon } from "./icons";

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
          <div className="card__place">
            <PinIcon size={18} />
            <span>{matchday.location.name}</span>
          </div>
          <div className="card__count">
            <PersonIcon size={18} />
            <span>{plural(matchday.playersCount, "jogador", "jogadores")}</span>
          </div>
          <div className="people" aria-hidden="true">
            {Array.from({ length: matchday.playersCount }, (_, i) => (
              <PersonIcon key={i} size={14} strokeWidth={2.4} />
            ))}
          </div>
        </div>
      </div>
      {matchday.mvps.length > 0 && (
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
