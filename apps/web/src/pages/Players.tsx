import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ApiError, listPlayers } from "../api";
import { BallLoader } from "../components/BallLoader";
import { BottomNav } from "../components/BottomNav";
import { PersonIcon, PlusIcon } from "../components/icons";
import { ScreenHeader } from "../components/ScreenHeader";
import { SearchInput } from "../components/SearchInput";
import { initials, matchesName, plural } from "../lib/format";

type SortKey = "name" | "mvps" | "goals" | "assists";
const SORTS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Nome" },
  { key: "mvps", label: "MVPs" },
  { key: "goals", label: "Gols" },
  { key: "assists", label: "Assists" },
];

export function Players() {
  const { data, error, isPending } = useQuery({
    queryKey: ["players"],
    queryFn: listPlayers,
  });
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("name");
  if (error instanceof ApiError && error.status === 401) return <Navigate to="/login" replace />;
  const visible = (data?.filter((p) => matchesName(p.name, query)) ?? []).sort((a, b) =>
    sort === "name" ? a.name.localeCompare(b.name, "pt-BR") : b[sort] - a[sort] || a.name.localeCompare(b.name, "pt-BR"),
  );

  return (
    <div className="screen">
      <main className="page page--nav">
        <ScreenHeader
          title="Jogadores"
          subtitle={data ? `${plural(data.length, "jogador", "jogadores")} no grupo` : "Quem joga com a gente"}
          icon={<PersonIcon size={30} />}
          action={
            <Link to="/jogadores/novo" className="btn-primary">
              <PlusIcon size={18} />
              Novo jogador
            </Link>
          }
        />
        {isPending && <BallLoader label="Carregando jogadores…" />}
        {error && (
          <p className="card-message" role="alert">
            Não foi possível carregar os jogadores. Tente novamente.
          </p>
        )}
        {data?.length === 0 && <p className="card-message">Nenhum jogador cadastrado ainda.</p>}
        {data && <SearchInput count={data.length} value={query} onChange={setQuery} />}
        {data && data.length > 1 && (
          <div className="chips" role="group" aria-label="Ordenar por">
            {SORTS.map((s) => (
              <button
                key={s.key}
                type="button"
                className="chip"
                aria-pressed={sort === s.key}
                onClick={() => setSort(s.key)}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
        {data && data.length > 0 && visible.length === 0 && <p className="card-message">Nenhum jogador encontrado.</p>}
        {visible.length > 0 && (
          <ul className="list">
            {visible.map((p) => (
              <li key={p.id} className="row-card row-card--link">
                <span className="avatar" aria-hidden="true">
                  {initials(p.name)}
                </span>
                <Link to={`/jogadores/${p.id}`} className="card__stretched">
                  {p.name}
                </Link>
                <span className="row-card__stats">
                  <span>
                    {p.mvps} MVP · {p.goals} G · {p.assists} A
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
