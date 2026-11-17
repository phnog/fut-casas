import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

// useState que sobrevive a sair da tela e a recarregar a página (localStorage; falha em silêncio se bloqueado).
export function usePersistentState<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // sem armazenamento: o estado vale só enquanto a tela está aberta
    }
  }, [key, value]);
  return [value, setValue];
}
