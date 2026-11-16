import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError, createLocation } from "../api";
import { PinIcon } from "../components/icons";
import { NameForm } from "../components/NameForm";
import { ScreenHeader } from "../components/ScreenHeader";

export function NewLocation() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: createLocation,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["locations"] });
      navigate("/locais", { replace: true });
    },
  });

  return (
    <div className="screen">
      <main className="page">
        <ScreenHeader title="Novo local" subtitle="Onde a gente joga" icon={<PinIcon size={30} />} />
        <NameForm
          backTo="/locais"
          label="Nome do local"
          placeholder="Ex.: Arena Central"
          submitLabel="Salvar local"
          pending={mutation.isPending}
          error={
            !mutation.isError
              ? ""
              : mutation.error instanceof ApiError && mutation.error.status === 409
                ? "Já existe um local com esse nome."
                : "Não foi possível salvar. Tente novamente."
          }
          onSubmit={(name) => mutation.mutate({ name })}
        />
      </main>
    </div>
  );
}
