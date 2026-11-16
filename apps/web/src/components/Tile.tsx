import type { ReactNode } from "react";

export function Tile({ icon, value, label, textValue }: { icon: ReactNode; value: string; label: ReactNode; textValue?: boolean }) {
  return (
    <div className="tile">
      {icon}
      <div className={textValue ? "tile__value tile__value--text" : "tile__value"}>{value}</div>
      <div className="tile__label">{label}</div>
    </div>
  );
}
