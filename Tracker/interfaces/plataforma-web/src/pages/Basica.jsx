import Layout from "../components/Layout.jsx";
import { IconoChevron } from "../components/Iconos.jsx";
import { RECOMENDACIONES } from "../datos/ejemplo.js";
import { useEffect, useState } from "react";
import { useAuth } from "../contexto/AuthContext.jsx";

const LEYENDA = [
  { prioridad: "alta", texto: "Prioridad alta" },
  { prioridad: "media", texto: "Prioridad media" },
  { prioridad: "baja", texto: "Prioridad baja" },
];

export default function Basica({ onNavegar, onCerrarSesion }) {
  // Una recomendación abierta a la vez (en el diseño arranca abierta la primera).
  const [abierta, setAbierta] = useState(1);
  const { usuario, cerrarSesion } = useAuth();
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    fetch("/api/mis-documentos", {
      headers: { Authorization: `Bearer ${usuario.token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          cerrarSesion(); // token vencido o inválido: vuelve al login
          return null;
        }
        return res.json();
      })
      .then((d) => d && setDatos(d));
  }, [usuario.token]);

  return (
    <Layout
      activo="basica"
      onNavegar={onNavegar}
      onCerrarSesion={onCerrarSesion}
      titulo="Diagnóstico del sitio"
      subtitulo="A partir de los datos, pudimos obtener la siguiente información:"
    >
      <ul className="recomendaciones">
        {RECOMENDACIONES.map((r) => {
          const estaAbierta = abierta === r.id;
          return (
            <li key={r.id} className={`recomendacion recomendacion--${r.prioridad}`}>
              <button
                type="button"
                className="recomendacion__encabezado"
                aria-expanded={estaAbierta}
                onClick={() => setAbierta(estaAbierta ? null : r.id)}
              >
                <span className="indicador" aria-hidden="true" />
                <span className="recomendacion__texto">{r.titulo}</span>
                <span className={`desplegable__icono${estaAbierta ? " desplegable__icono--abierto" : ""}`}>
                  <IconoChevron />
                </span>
              </button>
              {estaAbierta && r.queHacer && (
                <div className="recomendacion__detalle">
                  <p className="recomendacion__detalle-titulo">Qué puedes hacer</p>
                  <p className="recomendacion__detalle-texto">{r.queHacer}</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <ul className="leyenda" aria-label="Significado de los colores">
        {LEYENDA.map((l) => (
          <li key={l.prioridad} className={`leyenda__item recomendacion--${l.prioridad}`}>
            <span className="indicador" aria-hidden="true" />
            {l.texto}
          </li>
        ))}
      </ul>
    </Layout>
  );
}
