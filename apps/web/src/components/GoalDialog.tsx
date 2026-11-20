import { useEffect, useRef, useState } from "react";
import type { Stats } from "@fut-casas/shared";
import { initials } from "../lib/format";
import type { Team } from "./MatchPanel";

type Props = {
  team: Team | null;
  players: Stats[];
  teams: Record<number, Team>;
  onClose: () => void;
  onConfirm: (scorerId: number, assistId: number | null) => void;
  onOwnGoal: () => void;
};

// Fluxo em dois passos para o time que marcou: quem fez o gol e, depois, quem deu a assistência (ou ninguém).
// Gol contra só altera o placar: não conta estatística para ninguém.
export function GoalDialog({ team, players, teams, onClose, onConfirm, onOwnGoal }: Props) {
  const open = team !== null;
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="goal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Montado só com o modal aberto: o passo volta ao início a cada gol. */}
      {team && <GoalSteps team={team} players={players} teams={teams} onClose={onClose} onConfirm={onConfirm} onOwnGoal={onOwnGoal} />}
    </dialog>
  );
}

function GoalSteps({ team, players, teams, onClose, onConfirm, onOwnGoal }: Omit<Props, "team"> & { team: Team }) {
  const [scorerId, setScorerId] = useState<number | null>(null);
  const squad = players.filter((p) => teams[p.playerId] === team);
  const mates = squad.filter((p) => p.playerId !== scorerId);

  const pick = (p: Stats, onPick: () => void) => (
    <li key={p.playerId}>
      <button type="button" className="pick" onClick={onPick}>
        <span className="avatar" aria-hidden="true">
          {initials(p.playerName)}
        </span>
        <span className="pick__name">{p.playerName}</span>
      </button>
    </li>
  );

  return scorerId === null ? (
    <>
      <h2 id="goal-title">Gol do Time {team}: quem fez?</h2>
      <ul className="pick-list">{squad.map((p) => pick(p, () => setScorerId(p.playerId)))}</ul>
      <div className="modal__actions modal__actions--split">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancelar
        </button>
        <button type="button" className="btn-secondary" onClick={onOwnGoal}>
          Gol contra
        </button>
      </div>
    </>
  ) : (
    <>
      <h2 id="goal-title">Gol do Time {team}: quem deu a assistência?</h2>
      <ul className="pick-list">{mates.map((p) => pick(p, () => onConfirm(scorerId, p.playerId)))}</ul>
      <div className="modal__actions modal__actions--split">
        <button type="button" className="btn-secondary" onClick={() => setScorerId(null)}>
          Voltar
        </button>
        <button type="button" className="btn-primary" onClick={() => onConfirm(scorerId, null)}>
          Sem assistência
        </button>
      </div>
    </>
  );
}
