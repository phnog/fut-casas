import { Link } from "react-router-dom";
import { ScreenHeader } from "../components/ScreenHeader";

// Placeholder até a tela de criar partida ser construída.
export function NewMatchday() {
  return (
    <div className="screen">
      <main className="page">
        <ScreenHeader title="Nova pelada" subtitle="Em construção" />
        <p className="card-message">
          Esta tela ainda não foi construída. <Link to="/">Voltar para as peladas</Link>
        </p>
      </main>
    </div>
  );
}
