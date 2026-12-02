import { useEffect, useState } from "react";
import { BallLoader } from "./BallLoader";

// Tela cheia exibida enquanto a API (Render free tier) acorda do cold start.
export function ApiWakeLoader() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="api-wake">
      <BallLoader label="Carregando API…" />
      {slow && (
        <p className="api-wake__hint">O servidor estava dormindo e está acordando. Pode levar até 1 minuto.</p>
      )}
    </div>
  );
}
