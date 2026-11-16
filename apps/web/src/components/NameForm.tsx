import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftIcon } from "./icons";

type Props = {
  backTo: string;
  label: string;
  placeholder: string;
  submitLabel: string;
  pending: boolean;
  error: string;
  onSubmit: (name: string) => void;
};

// Formulário de um campo (nome), usado para criar jogador e local.
export function NameForm({ backTo, label, placeholder, submitLabel, pending, error, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const trimmed = name.trim();
  const invalid = touched && trimmed.length === 0;

  const handle = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (trimmed.length > 0) onSubmit(trimmed);
  };

  return (
    <>
      <Link to={backTo} className="back-link">
        <ArrowLeftIcon size={18} />
        Voltar
      </Link>
      <form className="form-card" onSubmit={handle} noValidate>
        <label htmlFor="name">{label}</label>
        <input
          id="name"
          value={name}
          maxLength={80}
          placeholder={placeholder}
          autoComplete="off"
          autoFocus
          aria-invalid={invalid}
          aria-describedby={invalid || error ? "name-error" : undefined}
          onChange={(e) => setName(e.target.value)}
        />
        {(invalid || error) && (
          <p id="name-error" role="alert">
            {error || "Informe um nome."}
          </p>
        )}
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Salvando…" : submitLabel}
        </button>
      </form>
    </>
  );
}
