import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { finalizeMatchday } from "../api";
import { FlagIcon } from "./icons";

// Botão "Finalizar dia" que abre um modal de confirmação, usado no cartão da lista (small) e no detalhe.
export function FinalizeDay({ matchdayId, small = false }: { matchdayId: number; small?: boolean }) {
  const queryClient = useQueryClient();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const finalize = useMutation({
    mutationFn: () => finalizeMatchday(matchdayId),
    onSuccess: (detail) => {
      queryClient.setQueryData(["matchday", matchdayId], detail);
      setOpen(false);
    },
    // 409: já estava finalizado em outro lugar; recarrega para refletir o estado real.
    onError: () => queryClient.invalidateQueries({ queryKey: ["matchday", matchdayId] }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["matchdays"] }),
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const close = () => {
    if (finalize.isPending) return;
    finalize.reset();
    setOpen(false);
  };
  const size = small ? " btn--small" : "";

  return (
    <>
      <button type="button" className={`btn-finish${size}`} onClick={() => setOpen(true)}>
        <FlagIcon size={small ? 16 : 18} />
        Finalizar dia
      </button>
      <dialog
        ref={dialogRef}
        className="modal"
        aria-labelledby={`finalize-title-${matchdayId}`}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <h2 id={`finalize-title-${matchdayId}`}>Finalizar este dia?</h2>
        <p>Depois disso, as estatísticas não podem mais ser alteradas.</p>
        {finalize.isError && (
          <p className="modal__error" role="alert">
            Não foi possível finalizar. Tente novamente.
          </p>
        )}
        <div className="modal__actions">
          <button type="button" className="btn-secondary" disabled={finalize.isPending} onClick={close}>
            Cancelar
          </button>
          <button type="button" className="btn-primary" disabled={finalize.isPending} onClick={() => finalize.mutate()}>
            {finalize.isPending ? "Finalizando…" : "Sim, finalizar"}
          </button>
        </div>
      </dialog>
    </>
  );
}
