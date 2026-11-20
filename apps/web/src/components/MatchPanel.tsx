import { useEffect, useState } from "react";
import type { Stats } from "@fut-casas/shared";
import { initials, matchesName } from "../lib/format";
import { SearchInput } from "./SearchInput";
import { usePersistentState } from "../lib/usePersistentState";
import { GoalDialog } from "./GoalDialog";
import { GloveIcon, PauseIcon, PlayIcon, TrophyIcon } from "./icons";

export type Team = "A" | "B";
export type Keepers = Record<Team, number | null>;

const DURATION_PRESETS = [7, 8, 10];
const MAX_MINUTES = 120;
const GOAL_PRESETS = [2, 3];
const MAX_GOALS = 20;

const mmss = (ms: number, round: (n: number) => number) => {
  const total = round(ms / 1000);
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${mm}:${ss}`;
};
// Passou do tempo: o relógio segue em negativo (ex.: -00:12) em vez de parar em zero.
const clock = (ms: number) => (ms >= 0 ? mmss(ms, Math.ceil) : `-${mmss(-ms, Math.floor)}`);
const elapsedClock = (ms: number) => mmss(ms, Math.floor);

// Confete da vitória: posição, atraso e cor fixos para a animação ser a mesma a cada render.
const CONFETTI = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${((i * 53) % 90) / 100}s`,
  drift: `${((i * 29) % 60) - 30}px`,
  hue: i % 3,
}));

const other = (team: Team): Team => (team === "A" ? "B" : "A");

type GoalEvent = {
  id: number;
  at: string;
  team: Team;
  scorer: string | null; // null = gol contra
  assist: string | null;
};

// Linha de chips (atalhos + campo livre), usada para a duração e para os gols da partida.
function PresetField({
  legend,
  presets,
  unit,
  preset,
  custom,
  max,
  onPreset,
  onCustom,
}: {
  legend: string;
  presets: number[];
  unit: string;
  preset: number;
  custom: string;
  max: number;
  onPreset: (n: number) => void;
  onCustom: (v: string) => void;
}) {
  const value = custom !== "" ? Number(custom) : preset;
  const valid = Number.isInteger(value) && value >= 1 && value <= max;
  return (
    <fieldset className="match__duration">
      <legend>{legend}</legend>
      <div className="chips chips--paper chips--fit">
        {presets.map((n) => (
          <button
            key={n}
            type="button"
            className="chip"
            aria-pressed={custom === "" && preset === n}
            onClick={() => onPreset(n)}
          >
            {n} {unit}
          </button>
        ))}
        <input
          className="chip chip--input"
          type="number"
          inputMode="numeric"
          min={1}
          max={max}
          value={custom}
          placeholder="Outro"
          aria-label={`${legend}: outro valor`}
          aria-pressed={custom !== ""}
          aria-invalid={!valid}
          onChange={(e) => onCustom(e.target.value)}
        />
      </div>
      {!valid && <p role="alert">Informe de 1 a {max}.</p>}
    </fieldset>
  );
}

// Quem está em quadra, o relógio e o placar vivem só na tela; gols, partidas e clean sheets vão para o banco.
export function MatchPanel({
  matchdayId,
  players,
  keepers,
  onKeepers,
  onStart,
  onEnd,
  onGoal,
}: {
  matchdayId: number;
  players: Stats[];
  keepers: Keepers;
  onKeepers: (keepers: Keepers) => void;
  onStart: (teams: Record<number, Team>) => void;
  // Recebe quem ganhou clean sheet: o goleiro do time cujo adversário não fez gol.
  onEnd: (cleanSheetIds: number[]) => void;
  onGoal: (scorerId: number, assistId: number | null) => void;
}) {
  // A partida em andamento (times, placar, relógio) fica guardada por pelada e volta ao reabrir a tela.
  const persist = <T,>(name: string, initial: T) => usePersistentState<T>(`match:${matchdayId}:${name}`, initial);
  // idle → picking → live → over; de "over" sai uma nova partida (o time vencedor fica em quadra).
  const [phase, setPhase] = persist<"idle" | "picking" | "live" | "over">("phase", "idle");
  const [teams, setTeams] = persist<Record<number, Team>>("teams", {});
  const [fromOver, setFromOver] = persist("fromOver", false);
  const [matchKeepers, setMatchKeepers] = persist<Keepers>("matchKeepers", {
    A: null,
    B: null,
  });
  const [search, setSearch] = useState("");
  const [goalTeam, setGoalTeam] = useState<Team | null>(null);
  const [score, setScore] = persist<Record<Team, number>>("score", {
    A: 0,
    B: 0,
  });
  const [goalLog, setGoalLog] = persist<GoalEvent[]>("goalLog", []);
  // Pênaltis só decidem quem fica em quadra; não entram no placar nem nas estatísticas.
  const [penaltyOpen, setPenaltyOpen] = useState(false);
  const [shootout, setShootout] = persist<Team | null>("shootout", null);
  const [durationPreset, setDurationPreset] = useState(10);
  const [durationCustom, setDurationCustom] = useState("");
  const [targetPreset, setTargetPreset] = useState(2);
  const [targetCustom, setTargetCustom] = useState("");
  const [target, setTarget] = persist("target", 2); // meta da partida em andamento
  const [totalMs, setTotalMs] = persist("totalMs", 0);
  // Relógio: enquanto roda, o restante é calculado a partir de endAt (não deriva com o intervalo).
  const [remaining, setRemaining] = persist("remaining", 0);
  const [endAt, setEndAt] = persist<number | null>("endAt", null);
  const running = endAt !== null;

  // Digitar no campo vale mais que o atalho; vazio volta para o atalho escolhido.
  const duration = durationCustom !== "" ? Number(durationCustom) : durationPreset;
  const durationValid = Number.isInteger(duration) && duration >= 1 && duration <= MAX_MINUTES;
  const goalsToWin = targetCustom !== "" ? Number(targetCustom) : targetPreset;
  const goalsValid = Number.isInteger(goalsToWin) && goalsToWin >= 1 && goalsToWin <= MAX_GOALS;

  useEffect(() => {
    if (endAt === null) return;
    const id = setInterval(() => setRemaining(endAt - Date.now()), 250);
    return () => clearInterval(id);
  }, [endAt]);

  const pause = () => {
    if (endAt === null) return;
    setRemaining(endAt - Date.now());
    setEndAt(null);
  };
  const resume = () => setEndAt(Date.now() + remaining);

  const side = (team: Team) => players.filter((p) => teams[p.playerId] === team);
  const nameOf = (id: number) => players.find((p) => p.playerId === id)?.playerName ?? "";
  const toggle = (id: number, team: Team) =>
    setTeams((cur) => {
      const next = { ...cur };
      if (next[id] === team) delete next[id];
      else next[id] = team;
      return next;
    });

  // Só vale o goleiro que ainda está no time (jogador removido do time deixa de ser goleiro).
  const keeperOf = (team: Team) => {
    const k = keepers[team];
    return k !== null && teams[k] === team ? k : null;
  };
  // Goleiro fixo: escolhido ao montar os times (luva) e mantido até encerrar a partida.
  const toggleKeeper = (id: number) => {
    const team = teams[id];
    if (!team) return;
    onKeepers({ ...keepers, [team]: keepers[team] === id ? null : id });
  };

  // Fim de jogo (pelo botão ou ao atingir a meta de gols): pausa o relógio, grava no banco e
  // espera "Nova partida". O clean sheet vai para o goleiro do time cujo adversário não fez gol.
  const finish = (finalScore: Record<Team, number>, penaltyWinner: Team | null = null) => {
    const cleanSheets = (["A", "B"] as const)
      .filter((team) => finalScore[other(team)] === 0)
      .map((team) => matchKeepers[team])
      .filter((k): k is number => k !== null);
    setRemaining(endAt !== null ? endAt - Date.now() : remaining);
    setEndAt(null);
    setGoalTeam(null);
    setScore(finalScore);
    setPenaltyOpen(false);
    setShootout(penaltyWinner);
    setPhase("over");
    onEnd(cleanSheets);
  };

  const tied = score.A === score.B;
  const winner: Team | null = tied ? shootout : score.A > score.B ? "A" : "B";

  const startFresh = () => {
    setTeams({});
    setFromOver(false);
    onKeepers({ A: null, B: null });
    setPhase("picking");
  };
  // Mesmo seletor de sempre, já com o time vencedor marcado (jogadores e goleiro). Em empate, mantém os dois times.
  const startRematch = () => {
    setFromOver(true);
    if (winner) {
      setTeams((cur) => Object.fromEntries(Object.entries(cur).filter(([, t]) => t === winner)));
      onKeepers({ A: null, B: null, [winner]: matchKeepers[winner] });
    } else {
      onKeepers(matchKeepers);
    }
    setPhase("picking");
  };

  const registerGoal = (scorerId: number, assistId: number | null) => {
    if (!goalTeam) return;
    const next = { ...score, [goalTeam]: score[goalTeam] + 1 };
    const left = endAt !== null ? endAt - Date.now() : remaining;
    setScore(next);
    setGoalLog((log) => [
      {
        id: log.length,
        at: elapsedClock(totalMs - left),
        team: goalTeam,
        scorer: nameOf(scorerId),
        assist: assistId === null ? null : nameOf(assistId),
      },
      ...log,
    ]);
    onGoal(scorerId, assistId);
    setGoalTeam(null);
    if (next[goalTeam] >= target) finish(next);
  };

  // Gol contra: o ponto vai para o time, mas ninguém ganha gol nem assistência (nada vai ao banco).
  const registerOwnGoal = () => {
    if (!goalTeam) return;
    const next = { ...score, [goalTeam]: score[goalTeam] + 1 };
    const left = endAt !== null ? endAt - Date.now() : remaining;
    setScore(next);
    setGoalLog((log) => [
      { id: log.length, at: elapsedClock(totalMs - left), team: goalTeam, scorer: null, assist: null },
      ...log,
    ]);
    setGoalTeam(null);
    if (next[goalTeam] >= target) finish(next);
  };

  const penaltyPicker = (selected: Team | null, onPick: (team: Team) => void) => (
    <>
      <p className="match__hint">Quem ganhou nos pênaltis?</p>
      <div className="chips chips--paper chips--fit">
        {(["A", "B"] as const).map((team) => (
          <button
            key={team}
            type="button"
            className="chip"
            aria-pressed={selected === team}
            onClick={() => onPick(team)}
          >
            Time {team}
          </button>
        ))}
      </div>
    </>
  );

  if (phase === "live" || phase === "over") {
    const over = phase === "over";
    // Passou do tempo e continua empatado: só os pênaltis encerram a partida.
    const needPenalties = !over && remaining <= 0 && tied;
    return (
      <section className="form-card" aria-label={over ? "Fim de jogo" : "Partida em andamento"}>
        <p className="match__title">
          {over ? "Fim de jogo" : "Partida em andamento"} · até {target} gols
        </p>
        <div className="match__timer">
          <div
            className={remaining <= 0 ? "match__clock match__clock--over" : "match__clock"}
            role="timer"
            aria-label="Tempo restante"
          >
            {clock(remaining)}
          </div>
          {!over && (
            <button
              type="button"
              className={running ? "icon-btn icon-btn--pause" : "icon-btn icon-btn--play"}
              aria-label={running ? "Pausar" : "Continuar"}
              onClick={running ? pause : resume}
            >
              {running ? <PauseIcon size={26} strokeWidth={3} /> : <PlayIcon size={26} strokeWidth={3} />}
            </button>
          )}
        </div>
        {over && winner && (
          <div className="confetti" aria-hidden="true" key={winner}>
            {CONFETTI.map((c, i) => (
              <span
                key={i}
                className={`confetti__piece confetti__piece--${c.hue}`}
                style={{
                  left: c.left,
                  animationDelay: c.delay,
                  ["--drift" as string]: c.drift,
                }}
              />
            ))}
          </div>
        )}
        {over && (
          <p className={winner ? "match__hint match__winner-text" : "match__hint"}>
            {!tied ? `Time ${winner} venceu!` : shootout ? `Empate. Time ${shootout} venceu nos pênaltis!` : "Empate."}
          </p>
        )}
        {!over && remaining <= 0 && <p className="match__hint match__hint--over">Tempo esgotado.</p>}
        <div className="match__score" aria-label="Placar">
          {(["A", "B"] as const).map((team, i) => (
            <div
              key={team}
              className={[
                "match__side",
                over && winner === team && "match__side--winner",
                over && winner && winner !== team && "match__side--loser",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{ order: i === 0 ? 0 : 2 }}
            >
              {over && winner === team && (
                <TrophyIcon size={30} className="match__trophy" aria-label="Vencedor" role="img" />
              )}
              <span className="match__side-name">Time {team}</span>
              <span className="match__keeper-name">
                <GloveIcon size={14} /> {nameOf(matchKeepers[team] ?? -1)}
              </span>
              <span className="match__goals" aria-live="polite">
                {score[team]}
              </span>
              {!over && (
                <button type="button" className="btn-primary btn--small" onClick={() => setGoalTeam(team)}>
                  Marcar gol
                </button>
              )}
            </div>
          ))}
          <span className="match__versus" style={{ order: 1 }} aria-hidden="true">
            ×
          </span>
        </div>
        {goalLog.length > 0 && (
          <ol className="match__log" aria-label="Gols da partida">
            {goalLog.map((g) => (
              <li key={g.id}>
                <span className="match__log-time">{g.at}</span>
                <span className="match__log-who">
                  <strong>{g.scorer ?? "Gol contra"}</strong>
                  {g.assist && <span> · assist. {g.assist}</span>}
                </span>
                <span className="team-tag">Time {g.team}</span>
              </li>
            ))}
          </ol>
        )}
        <GoalDialog
          team={goalTeam}
          players={players}
          teams={teams}
          onClose={() => setGoalTeam(null)}
          onConfirm={registerGoal}
          onOwnGoal={registerOwnGoal}
        />
        {over && tied && shootout === null && (
          <div className="match__penalty">
            {!penaltyOpen ? (
              <button type="button" className="btn-secondary" onClick={() => setPenaltyOpen(true)}>
                Pênaltis
              </button>
            ) : (
              penaltyPicker(shootout, setShootout)
            )}
          </div>
        )}
        <div className="match__actions match__actions--center">
          {over ? (
            <button type="button" className="btn-primary btn--large" onClick={startRematch}>
              Nova partida
            </button>
          ) : needPenalties ? (
            penaltyOpen ? (
              <div className="match__penalty">{penaltyPicker(null, (team) => finish(score, team))}</div>
            ) : (
              <button type="button" className="btn-danger btn--large" onClick={() => setPenaltyOpen(true)}>
                Pênaltis
              </button>
            )
          ) : (
            <button type="button" className="btn-danger btn--large" onClick={() => finish(score)}>
              Encerrar partida
            </button>
          )}
        </div>
      </section>
    );
  }

  if (phase === "idle") {
    return (
      <section className="form-card" aria-label="Partida">
        <button type="button" className="btn-primary btn--block" disabled={players.length < 2} onClick={startFresh}>
          <PlayIcon size={20} />
          Iniciar partida
        </button>
        {players.length < 2 && <p className="match__hint">Adicione ao menos 2 jogadores ao dia para iniciar.</p>}
      </section>
    );
  }

  const a = side("A");
  const b = side("B");
  const balanced = a.length > 0 && a.length === b.length;
  const hasKeepers = keeperOf("A") !== null && keeperOf("B") !== null;
  return (
    <section className="form-card" aria-label="Escolher jogadores da partida">
      <p className="match__title">Quem vai jogar?</p>
      <SearchInput count={players.length} value={search} onChange={setSearch} />
      <ul className="match__picker">
        {players
          .filter((p) => matchesName(p.playerName, search))
          .map((p) => (
            <li key={p.playerId}>
              <span className="avatar" aria-hidden="true">
                {initials(p.playerName)}
              </span>
              <span className="match__name">{p.playerName}</span>
              <span className="chips chips--paper">
                {(["A", "B"] as const).map((team) => (
                  <button
                    key={team}
                    type="button"
                    className="chip chip--team"
                    aria-pressed={teams[p.playerId] === team}
                    aria-label={`${p.playerName} no time ${team}`}
                    onClick={() => toggle(p.playerId, team)}
                  >
                    {team}
                  </button>
                ))}
                <button
                  type="button"
                  className="chip chip--team"
                  disabled={!teams[p.playerId]}
                  aria-pressed={!!teams[p.playerId] && keepers[teams[p.playerId]!] === p.playerId}
                  aria-label={`${p.playerName} é o goleiro`}
                  onClick={() => toggleKeeper(p.playerId)}
                >
                  <GloveIcon size={20} />
                </button>
              </span>
            </li>
          ))}
      </ul>
      <p className="match__hint">
        Time A: {a.length} · Time B: {b.length}
      </p>
      {a.length + b.length > 0 && !balanced && (
        <p className="match__hint">Os dois times precisam ter o mesmo número de jogadores.</p>
      )}
      {!hasKeepers && <p className="match__hint">Marque a luva de cada time (goleiro).</p>}
      <PresetField
        legend="Partida de quantos gols"
        presets={GOAL_PRESETS}
        unit="gols"
        preset={targetPreset}
        custom={targetCustom}
        max={MAX_GOALS}
        onPreset={(n) => {
          setTargetPreset(n);
          setTargetCustom("");
        }}
        onCustom={setTargetCustom}
      />
      <PresetField
        legend="Duração da partida"
        presets={DURATION_PRESETS}
        unit="min"
        preset={durationPreset}
        custom={durationCustom}
        max={MAX_MINUTES}
        onPreset={(n) => {
          setDurationPreset(n);
          setDurationCustom("");
        }}
        onCustom={setDurationCustom}
      />
      <div className="match__actions">
        <button type="button" className="btn-secondary" onClick={() => setPhase(fromOver ? "over" : "idle")}>
          Cancelar
        </button>
        <button
          type="button"
          className="btn-primary"
          disabled={!balanced || !hasKeepers || !durationValid || !goalsValid}
          onClick={() => {
            const ms = duration * 60_000;
            const kept: Keepers = { A: keeperOf("A"), B: keeperOf("B") };
            setMatchKeepers(kept);
            setScore({ A: 0, B: 0 });
            setGoalLog([]);
            setPenaltyOpen(false);
            setShootout(null);
            setTarget(goalsToWin);
            setTotalMs(ms);
            onKeepers(kept);
            onStart(teams);
            setRemaining(ms);
            setEndAt(Date.now() + ms);
            setPhase("live");
          }}
        >
          Começar partida
        </button>
      </div>
    </section>
  );
}
