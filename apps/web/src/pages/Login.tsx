import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { loginSchema } from "@fut-casas/shared";
import { ApiError } from "../api";
import { useAuth } from "../auth";
import { ApiWakeLoader } from "../components/ApiWakeLoader";
import { ScreenHeader } from "../components/ScreenHeader";

export function Login() {
  const { authed, login } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (authed) return <Navigate to="/" replace />;
  if (authed === null) return <ApiWakeLoader />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!loginSchema.safeParse({ password }).success) return;
    try {
      await login(password);
      navigate("/", { replace: true });
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      setError(status === 429 ? "Muitas tentativas. Aguarde um minuto." : "Senha incorreta.");
    }
  };

  return (
    <div className="screen">
      <main className="page">
        <ScreenHeader title="Fut Casas" subtitle="Entre para ver as peladas" />
        <form className="form-card" onSubmit={onSubmit}>
          <label htmlFor="password">Senha</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn-primary">
            Entrar
          </button>
          {error && <p role="alert">{error}</p>}
        </form>
      </main>
    </div>
  );
}
