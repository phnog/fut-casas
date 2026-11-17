import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MatchdayDetail, Stats } from "@fut-casas/shared";
import { addPlayerToMatchday, ApiError, createPlayer, listPlayers } from "../api";
import { useState } from "react";
import { matchesName } from "../lib/format";
import { InlineAdd } from "./InlineAdd";
import { SearchInput } from "./SearchInput";

// Inclui jogadores na pelada em andamento: escolhe um já cadastrado ou cria um novo.
export function AddDayPlayer({ matchday }: { matchday: MatchdayDetail }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const players = useQuery({ queryKey: ["players"], queryFn: listPlayers });

  // Com a resposta da API a linha entra na lista na hora; só depois recarregamos o resto.
  const included = (stats: Stats) => {
    queryClient.setQueryData<MatchdayDetail>(["matchday", matchday.id], (cur) =>
      cur && !cur.stats.some((s) => s.playerId === stats.playerId) ? { ...cur, stats: [...cur.stats, stats] } : cur,
    );
    void queryClient.invalidateQueries({ queryKey: ["matchday", matchday.id] });
    void queryClient.invalidateQueries({ queryKey: ["matchdays"] });
  };

  const add = useMutation({
    mutationFn: (playerId: number) => addPlayerToMatchday(matchday.id, playerId),
    onSuccess: included,
  });
  const create = useMutation({
    mutationFn: async (name: string) => {
      const player = await createPlayer({ name });
      try {
        return await addPlayerToMatchday(matchday.id, player.id);
      } finally {
        void queryClient.invalidateQueries({ queryKey: ["players"] });
      }
    },
    onSuccess: included,
  });

  const inDay = new Set(matchday.stats.map((s) => s.playerId));
  const available = (players.data ?? []).filter((p) => !inDay.has(p.id));
  const createError = !create.error
    ? ""
    : create.error instanceof ApiError && create.error.status === 409
      ? "Já existe um jogador com esse nome."
      : "Não foi possível salvar.";

  return (
    <section className="form-card" aria-label="Adicionar jogador à pelada">
      <p className="match__title">Adicionar jogador</p>
      <SearchInput count={available.length} value={search} onChange={setSearch} />
      {available.length > 0 && (
        <div className="chips chips--wrap chips--paper">
          {available
            .filter((p) => matchesName(p.name, search))
            .map((p) => (
              <button
                key={p.id}
                type="button"
                className="chip"
                disabled={add.isPending}
                onClick={() => add.mutate(p.id)}
              >
                {p.name}
              </button>
            ))}
        </div>
      )}
      {add.isError && <p role="alert">Não foi possível adicionar o jogador.</p>}
      <InlineAdd
        label="Novo jogador"
        placeholder="Ex.: João Silva"
        pending={create.isPending}
        error={createError}
        onAdd={create.mutateAsync}
      />
    </section>
  );
}
