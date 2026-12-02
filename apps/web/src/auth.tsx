import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, ApiError } from "./api";

type AuthState = {
  authed: boolean | null; // null = verificando
  login: (password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    // No cold start do Render a API pode demorar ~1 min; erros de rede/5xx são retentados.
    let cancelled = false;
    const deadline = Date.now() + 120_000;
    const check = () =>
      api("/auth/me").then(
        () => !cancelled && setAuthed(true),
        (err) => {
          if (cancelled) return;
          const retryable = !(err instanceof ApiError) || err.status >= 500;
          if (retryable && Date.now() < deadline) setTimeout(check, 2000);
          else setAuthed(false);
        },
      );
    check();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (password: string) => {
    await api("/auth/login", { method: "POST", body: JSON.stringify({ password }) });
    setAuthed(true);
  };
  const logout = async () => {
    await api("/auth/logout", { method: "POST" });
    setAuthed(false);
  };

  return <Ctx.Provider value={{ authed, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth fora do AuthProvider");
  return ctx;
}
