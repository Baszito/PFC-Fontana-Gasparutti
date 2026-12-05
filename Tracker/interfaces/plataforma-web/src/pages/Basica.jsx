import Layout from "../components/Layout.jsx";
import { IconoChevron } from "../components/Iconos.jsx";
import { useEffect, useState } from "react";
import { useAuth } from "../contexto/AuthContext.jsx";

const LEYENDA = [
  { prioridad: "alta", texto: "Prioridad alta" },
  { prioridad: "media", texto: "Prioridad media" },
  { prioridad: "baja", texto: "Prioridad baja" },
];

export default function Basica({ onNavegar, onCerrarSesion }) {
  const { usuario, cerrarSesion } = useAuth();
  const [recomendaciones, setRecomendaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [abierta, setAbierta] = useState(null);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError("");

    fetch("/api/recomendaciones", {
      headers: { Authorization: `Bearer ${usuario.token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          cerrarSesion(); // token vencido o inválido: vuelve al login
          return null;
        }
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((lista) => {
        if (!activo || !lista) return;
        setRecomendaciones(lista);
        setAbierta(lista[0]?.id ?? null); // arranca abierta la primera
      })
      .catch(() => activo && setError("No se pudieron cargar las recomendaciones"))
      .finally(() => activo && setCargando(false));

    return () => {
      activo = false;
    };
  }, [usuario.token]);

  return (
    <Layout
      activo="basica"
      onNavegar={onNavegar}
      onCerrarSesion={onCerrarSesion}
      titulo="Diagnóstico del sitio"
      subtitulo="A partir de los datos, pudimos obtener la siguiente información:"
    >
      {cargando && <p>Cargando recomendaciones...</p>}
      {error && <p role="alert" style={{ color: "crimson" }}>{error}</p>}
      {!cargando && !error && recomendaciones.length === 0 && (
        <p>Todavía no hay recomendaciones generadas para tu sitio.</p>
      )}

      <ul className="recomendaciones">
        {recomendaciones.map((r) => {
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