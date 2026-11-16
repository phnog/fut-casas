import { NavLink } from "react-router-dom";
import { CalendarIcon, PersonIcon, PinIcon } from "./icons";

const items = [
  { to: "/", label: "Peladas", icon: <CalendarIcon size={22} />, end: true },
  { to: "/jogadores", label: "Jogadores", icon: <PersonIcon size={22} />, end: false },
  { to: "/locais", label: "Locais", icon: <PinIcon size={22} />, end: false },
];

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Principal">
      <div className="bottom-nav__inner">
        {items.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.end}>
            {i.icon}
            {i.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
