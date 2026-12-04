import { useId, useState } from "react";
import { IconoChevron } from "./Iconos.jsx";

// Sección con tarjeta que se abre y se cierra (Avanzada).
// El encabezado es un botón; el chevron rota según el estado.
export default function Desplegable({ titulo, descripcion, abiertoInicial = true, children }) {
  const [abierto, setAbierto] = useState(abiertoInicial);
  const idCuerpo = useId();

  return (
    <section className="desplegable">
      <button
        type="button"
        className="desplegable__encabezado"
        aria-expanded={abierto}
        aria-controls={idCuerpo}
        onClick={() => setAbierto(!abierto)}
      >
        <span className="desplegable__textos">
          <span className="seccion__titulo">{titulo}</span>
          <span className="seccion__descripcion">{descripcion}</span>
        </span>
        <span className={`desplegable__icono${abierto ? " desplegable__icono--abierto" : ""}`}>
          <IconoChevron />
        </span>
      </button>
      {abierto && (
        <div id={idCuerpo} className="desplegable__cuerpo">
          {children}
        </div>
      )}
    </section>
  );
}
