import type { ReactNode } from "react";
import { BallIcon } from "./icons";

export function ScreenHeader({
  title,
  subtitle,
  action,
  icon = <BallIcon size={30} />,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <header className="screen-header">
      <div className="screen-header__id">
        <div className="screen-header__icon">{icon}</div>
        <div style={{ minWidth: 0 }}>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>
      {action}
    </header>
  );
}
