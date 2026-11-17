// Só aparece quando a lista é grande o bastante para precisar de busca.
const MIN_ITEMS = 6;

export function SearchInput({
  count,
  value,
  onChange,
}: {
  count: number;
  value: string;
  onChange: (value: string) => void;
}) {
  if (count < MIN_ITEMS) return null;
  return (
    <input
      type="search"
      className="search"
      value={value}
      placeholder="Buscar jogador…"
      aria-label="Buscar jogador"
      autoComplete="off"
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
