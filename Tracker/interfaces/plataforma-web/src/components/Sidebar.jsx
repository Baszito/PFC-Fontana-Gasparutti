import Logo from "./Logo.jsx";
import { IconoBasica, IconoAvanzada, IconoAjustes, IconoSalir } from "./Iconos.jsx";

const ITEMS = [
  { id: "basica", texto: "Básica", Icono: IconoBasica },
  { id: "avanzada", texto: "Avanzada", Icono: IconoAvanzada },
  { id: "ajustes", texto: "Ajustes", Icono: IconoAjustes },
];

// activo: "basica" | "avanzada" | "ajustes"
export default function Sidebar({ activo, onNavegar, onCerrarSesion }) {
  return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        <Logo />
      </div>

      <nav className="sidebar__nav" aria-label="Principal">
        {ITEMS.map(({ id, texto, Icono }) => (
          <button
            key={id}
            type="button"
            className={`sidebar__item${activo === id ? " sidebar__item--activo" : ""}`}
            aria-current={activo === id ? "page" : undefined}
            onClick={() => onNavegar(id)}
          >
            <Icono />
            <span>{texto}</span>
          </button>
        ))}
      </nav>

      <button type="button" className="sidebar__item sidebar__salir" onClick={onCerrarSesion}>
        <IconoSalir />
        <span>Cerrar sesión</span>
      </button>
    </aside>
  );
}
