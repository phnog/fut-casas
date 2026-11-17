import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addPlayerToMatchday,
  ApiError,
  createLocation,
  createMatchday,
  createPlayer,
  listLocations,
  listMatchdays,
  listPlayers,
} from "../api";
import { BallLoader } from "../components/BallLoader";
import { ArrowLeftIcon } from "../components/icons";
import { InlineAdd } from "../components/InlineAdd";
import { ScreenHeader } from "../components/ScreenHeader";
import { plural } from "../lib/format";

// A pelada é sempre criada para o dia de hoje (data local, YYYY-MM-DD).
const today = () => new Date().toLocaleDateString("en-CA");
const todayLabel = () =>
  new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

const addError = (err: unknown, noun: string) =>
  !err ? "" : err instanceof ApiError && err.status === 409 ? `Já existe ${noun} com esse nome.` : "Não foi possível salvar.";

class PartialError extends Error {
  constructor(public matchdayId: number) {
    super("partial");
  }
}

export function NewMatchday() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const locations = useQuery({ queryKey: ["locations"], queryFn: listLocations });
  const players = useQuery({ queryKey: ["players"], queryFn: listPlayers });
  const matchdays = useQuery({ queryKey: ["matchdays"], queryFn: listMatchdays });

  const [locationId, setLocationId] = useState<number | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [touched, setTouched] = useState(false);

  const newLocation = useMutation({
    mutationFn: (name: string) => createLocation({ name }),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: ["locations"] });
      setLocationId(created.id);
    },
  });
  const newPlayer = useMutation({
    mutationFn: (name: string) => createPlayer({ name }),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: ["players"] });
      setSelected((cur) => [...cur, created.id]);
    },
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const matchday = await createMatchday({ date: today(), locationId: locationId! });
      const results = await Promise.allSettled(selected.map((id) => addPlayerToMatchday(matchday.id, id)));
      if (results.some((r) => r.status === "rejected")) throw new PartialError(matchday.id);
      return matchday.id;
    },
    onSuccess: (id) => navigate(`/peladas/${id}`, { replace: true }),
    // Com sucesso total ou parcial a pelada já existe: a lista precisa recarregar.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["matchdays"] }),
  });

  const unauthorized = [locations.error, players.error, mutation.error].some(
    (e) => e instanceof ApiError && e.status === 401,
  );
  if (unauthorized) return <Navigate to="/login" replace />;

  const partialError = mutation.error instanceof PartialError ? mutation.error : null;
  const partial = partialError !== null;
  const locationInvalid = touched && locationId === null;

  const toggle = (id: number) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const handle = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (locationId !== null) mutation.mutate();
  };

  const loading = locations.isPending || players.isPending || matchdays.isPending;
  const loadFailed = locations.isError || players.isError || matchdays.isError;
  const inProgress = matchdays.data?.find((m) => !m.finalized);

  return (
    <div className="screen">
      <main className="page">
        <ScreenHeader title="Nova pelada" subtitle={todayLabel()} />
        <Link to="/" className="back-link">
          <ArrowLeftIcon size={18} />
          Voltar
        </Link>
        {loading && <BallLoader label="Carregando…" />}
        {loadFailed && (
          <p className="card-message" role="alert">
            Não foi possível carregar locais e jogadores. Tente novamente.
          </p>
        )}
        {inProgress && (
          <p className="card-message" role="alert">
            Já existe uma pelada em andamento. Finalize-a antes de criar outra.{" "}
            <Link to={`/peladas/${inProgress.id}`}>Abrir a pelada</Link>
          </p>
        )}
        {locations.data && players.data && matchdays.data && !inProgress && (
          <form className="form-card" onSubmit={handle} noValidate>
            <fieldset>
              <legend>Local</legend>
              {locations.data.length > 0 && (
                <div className="chips chips--wrap chips--paper">
                  {locations.data.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      className="chip"
                      aria-pressed={locationId === l.id}
                      onClick={() => setLocationId(l.id)}
                    >
                      {l.name}
                    </button>
                  ))}
                </div>
              )}
              <InlineAdd
                label="Novo local"
                placeholder="Ex.: Arena Central"
                pending={newLocation.isPending}
                error={addError(newLocation.error, "um local")}
                onAdd={newLocation.mutateAsync}
              />
              {locationInvalid && <p role="alert">Escolha o local.</p>}
            </fieldset>

            <fieldset>
              <legend>Jogadores · {plural(selected.length, "selecionado", "selecionados")}</legend>
              {players.data.length > 0 && (
                <div className="chips chips--wrap chips--paper">
                  {players.data.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="chip"
                      aria-pressed={selected.includes(p.id)}
                      onClick={() => toggle(p.id)}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              )}
              <InlineAdd
                label="Novo jogador"
                placeholder="Ex.: João Silva"
                pending={newPlayer.isPending}
                error={addError(newPlayer.error, "um jogador")}
                onAdd={newPlayer.mutateAsync}
              />
            </fieldset>

            {mutation.isError && (
              <p role="alert">
                {partial ? (
                  <>
                    A pelada foi criada, mas nem todos os jogadores entraram. <Link to={`/peladas/${partialError!.matchdayId}`}>Abrir a pelada</Link>
                  </>
                ) : mutation.error instanceof ApiError && mutation.error.status === 409 ? (
                  "Já existe uma pelada em andamento. Finalize-a antes de criar outra."
                ) : (
                  "Não foi possível salvar. Tente novamente."
                )}
              </p>
            )}
            <button type="submit" className="btn-primary" disabled={mutation.isPending || partial}>
              {mutation.isPending ? "Salvando…" : "Criar pelada"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
