import { useAuth } from "../auth";

export function Home() {
  const { logout } = useAuth();
  return (
    <main>
      <h1>Fut Casas</h1>
      <p>Funcionalidades em breve.</p>
      <button onClick={logout}>Sair</button>
    </main>
  );
}
