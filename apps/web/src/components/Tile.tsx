import type { ReactNode } from "react";

export function Tile({
  icon,
  title,
  value,
  label,
  textValue,
}: {
  icon: ReactNode;
  // Com título, ele fica ao lado do ícone; sem, o ícone fica sozinho no topo.
  title?: string;
  value: string;
  label?: ReactNode;
  textValue?: boolean;
}) {
  return (
    <div className="tile">
      {title ? (
        <div className="tile__head">
          {icon}
          <span>{title}</span>
        </div>
      ) : (
        icon
      )}
      <div className={textValue ? "tile__value tile__value--text" : "tile__value"}>{value}</div>
      {label && <div className="tile__label">{label}</div>}
    </div>
  );
}
