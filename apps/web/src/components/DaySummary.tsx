import type { MatchdayDetail } from "@fut-casas/shared";
import { formatPoints, plural } from "../lib/format";
import { BallIcon, ClocheIcon, FishIcon, GoalIcon, PassIcon, StarIcon } from "./icons";
import { Tile } from "./Tile";

// Resumo do dia finalizado: MVP, bagre, artilheiro, garçom, participações (gols + assistências) e total de gols.
export function DaySummary({ matchday }: { matchday: MatchdayDetail }) {
  const mvps = matchday.stats.filter((s) => s.isMvp);
  const scorers = matchday.stats.filter((s) => s.isTopScorer);
  const waiters = matchday.stats.filter((s) => s.isTopAssist);
  const bagres = matchday.stats.filter((s) => s.isBagre);
  // Participações = gols + assistências; empates incluídos, e sem nenhuma ninguém é destaque.
  const parts = (s: { goals: number; assists: number }) => s.goals + s.assists;
  const maxParts = Math.max(0, ...matchday.stats.map(parts));
  const participants = maxParts > 0 ? matchday.stats.filter((s) => parts(s) === maxParts) : [];
  const names = (list: { playerName: string }[]) => (list.length > 0 ? list.map((s) => s.playerName).join(", ") : "—");

  return (
    <section className="tiles tiles--six" aria-label="Resumo do dia">
      <Tile
        icon={<StarIcon size={22} />}
        title="MVP"
        value={names(mvps)}
        textValue
        label={mvps[0] && `${formatPoints(mvps[0].points)} pts`}
      />
      <Tile
        icon={<FishIcon size={22} />}
        title="Bagre"
        value={names(bagres)}
        textValue
        label={bagres[0] && `${formatPoints(bagres[0].points)} pts`}
      />
      <Tile
        icon={<BallIcon size={22} />}
        title="Artilheiro"
        value={names(scorers)}
        textValue
        label={scorers[0] && plural(scorers[0].goals, "gol", "gols")}
      />
      <Tile
        icon={<ClocheIcon size={22} />}
        title="Garçom"
        value={names(waiters)}
        textValue
        label={waiters[0] && plural(waiters[0].assists, "assistência", "assistências")}
      />
      <Tile
        icon={<PassIcon size={22} />}
        title="Participações"
        value={names(participants)}
        textValue
        label={participants[0] && `${plural(maxParts, "participação", "participações")} · ${participants[0].goals} G + ${participants[0].assists} A`}
      />
      <Tile icon={<GoalIcon size={22} />} title="Gols no dia" value={String(matchday.totalGoals)} />
    </section>
  );
}
