import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { loginSchema } from "@fut-casas/shared";
import { ApiError } from "../api";
import { useAuth } from "../auth";

export function Login() {
  const { authed, login } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (authed) return <Navigate to="/" replace />;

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
    <form onSubmit={onSubmit}>
      <h1>Fut Casas</h1>
      <input
        type="password"
        placeholder="Senha"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoFocus
      />
      <button type="submit">Entrar</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
