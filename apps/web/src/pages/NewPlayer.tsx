import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError, createPlayer } from "../api";
import { PersonIcon } from "../components/icons";
import { NameForm } from "../components/NameForm";
import { ScreenHeader } from "../components/ScreenHeader";

export function NewPlayer() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: createPlayer,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["players"] });
      navigate("/jogadores", { replace: true });
    },
  });

  return (
    <div className="screen">
      <main className="page">
        <ScreenHeader title="Novo jogador" subtitle="Adicionar ao grupo" icon={<PersonIcon size={30} />} />
        <NameForm
          backTo="/jogadores"
          label="Nome do jogador"
          placeholder="Ex.: Rafael M."
          submitLabel="Salvar jogador"
          pending={mutation.isPending}
          error={
            !mutation.isError
              ? ""
              : mutation.error instanceof ApiError && mutation.error.status === 409
                ? "Já existe um jogador com esse nome."
                : "Não foi possível salvar. Tente novamente."
          }
          onSubmit={(name) => mutation.mutate({ name })}
        />
      </main>
    </div>
  );
}
