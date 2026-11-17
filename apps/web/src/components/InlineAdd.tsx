import { useState, type KeyboardEvent } from "react";
import { PlusIcon } from "./icons";

type Props = {
  label: string;
  placeholder: string;
  pending: boolean;
  error: string;
  onAdd: (name: string) => Promise<unknown>;
};

// Adiciona um item por nome sem sair da tela. Fica dentro de outro <form>,
// então o Enter é tratado aqui e nunca envia o formulário externo.
export function InlineAdd({ label, placeholder, pending, error, onAdd }: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const trimmed = name.trim();

  const submit = async () => {
    if (trimmed.length === 0) return;
    try {
      await onAdd(trimmed);
      setName("");
      setOpen(false);
    } catch {
      // o erro é exibido via prop `error`
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    void submit();
  };

  if (!open) {
    return (
      <div className="chips chips--wrap chips--paper">
        <button type="button" className="chip chip--add" onClick={() => setOpen(true)}>
          <PlusIcon size={14} /> {label}
        </button>
      </div>
    );
  }

  return (
    <div className="inline-add">
      <input
        value={name}
        maxLength={80}
        placeholder={placeholder}
        aria-label={label}
        autoComplete="off"
        autoFocus
        onChange={(e) => setName(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <button type="button" className="chip" disabled={pending || trimmed.length === 0} onClick={() => void submit()}>
        {pending ? "Salvando…" : "Adicionar"}
      </button>
      <button type="button" className="chip" onClick={() => setOpen(false)}>
        Cancelar
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
