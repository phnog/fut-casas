import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "./api";

type AuthState = {
  authed: boolean | null; // null = verificando
  login: (password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    api("/auth/me").then(() => setAuthed(true), () => setAuthed(false));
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
