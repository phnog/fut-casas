import { useState } from "react";
import type { MatchdayDetail } from "@fut-casas/shared";
import { buildMatchdayPdf, pdfFileName } from "../lib/matchdayPdf";
import { ShareIcon } from "./icons";

// Gera o PDF do dia finalizado e abre o compartilhamento do aparelho; sem suporte, baixa o arquivo.
export function SharePdfButton({ matchday }: { matchday: MatchdayDetail }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const share = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const blob = await buildMatchdayPdf(matchday);
      const file = new File([blob], pdfFileName(matchday), { type: "application/pdf" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Fut dos Casas" });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = file.name;
        link.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      // Fechar a janela de compartilhamento não é erro.
      if (!(err instanceof DOMException && err.name === "AbortError")) setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className="btn-primary" disabled={busy} onClick={() => void share()}>
        <ShareIcon size={18} />
        {busy ? "Gerando PDF…" : "Compartilhar"}
      </button>
      {failed && (
        <p className="card-message" role="alert">
          Não foi possível gerar o PDF. Tente novamente.
        </p>
      )}
    </>
  );
}
