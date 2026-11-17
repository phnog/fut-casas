import { Link, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ApiError, listLocations } from "../api";
import { BallLoader } from "../components/BallLoader";
import { BottomNav } from "../components/BottomNav";
import { PinIcon, PlusIcon } from "../components/icons";
import { ScreenHeader } from "../components/ScreenHeader";
import { plural } from "../lib/format";

export function Locations() {
  const { data, error, isPending } = useQuery({ queryKey: ["locations"], queryFn: listLocations });
  if (error instanceof ApiError && error.status === 401) return <Navigate to="/login" replace />;

  return (
    <div className="screen">
      <main className="page page--nav">
        <ScreenHeader
          title="Locais"
          subtitle={data ? `${plural(data.length, "local", "locais")} cadastrados` : "Onde a gente joga"}
          icon={<PinIcon size={30} />}
          action={
            <Link to="/locais/novo" className="btn-primary">
              <PlusIcon size={18} />
              Novo local
            </Link>
          }
        />
        {isPending && <BallLoader label="Carregando locais…" />}
        {error && (
          <p className="card-message" role="alert">
            Não foi possível carregar os locais. Tente novamente.
          </p>
        )}
        {data?.length === 0 && <p className="card-message">Nenhum local cadastrado ainda.</p>}
        {data && data.length > 0 && (
          <ul className="list">
            {data.map((l) => (
              <li key={l.id} className="row-card">
                <PinIcon size={22} />
                <span>{l.name}</span>
                <span className="row-card__stats">{plural(l.matchdays, "dia", "dias")}</span>
              </li>
            ))}
          </ul>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
