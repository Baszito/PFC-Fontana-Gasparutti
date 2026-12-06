import { useEffect, useState } from "react";
import Layout from "../components/Layout.jsx";
import Desplegable from "../components/Desplegable.jsx";
import { useAuth } from "../contexto/AuthContext.jsx";

function Indicador({ nombre, valor, variacion, tendencia, bueno }) {
  const flecha = tendencia === "sube" ? "↑" : "↓";
  return (
    <div className="indicador-dato">
      <span className="indicador-dato__nombre">{nombre}</span>
      <span className="indicador-dato__valor">{valor}</span>
      {variacion ? (
        <span className={`indicador-dato__variacion ${bueno ? "variacion--buena" : "variacion--mala"}`}>
          {flecha} {variacion}
        </span>
      ) : (
        <span className="indicador-dato__variacion">—</span>
      )}
    </div>
  );
}

export default function Avanzada({ onNavegar, onCerrarSesion }) {
  const { usuario, cerrarSesion } = useAuth();
  const [indicadores, setIndicadores] = useState([]);
  const [detalle, setDetalle] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError("");

    fetch("/api/avanzada", {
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
      .then((data) => {
        if (!activo || !data) return;
        setIndicadores(data.indicadores || []);
        setDetalle(data.detalle || []);
      })
      .catch(() => activo && setError("No se pudieron cargar los datos"))
      .finally(() => activo && setCargando(false));

    return () => {
      activo = false;
    };
  }, [usuario.token]);

  return (
    <Layout
      activo="avanzada"
      onNavegar={onNavegar}
      onCerrarSesion={onCerrarSesion}
      titulo="Análisis detallado"
      subtitulo="Explora en detalle cómo se comporta tu sitio. Abre cada sección para ver más."
      ancho="ancho"
    >
      {cargando && <p>Cargando datos...</p>}
      {error && <p role="alert" style={{ color: "crimson" }}>{error}</p>}

      {!cargando && !error && (
        <div className="secciones">
          <Desplegable titulo="Datos generales" descripcion="Últimos 30 días, comparado con el período anterior.">
            {indicadores.length === 0 ? (
              <p>Todavía no hay métricas calculadas para tu sitio.</p>
            ) : (
              <>
                {/* 4 indicadores en la primera fila y 3 en la segunda */}
                <div className="indicadores indicadores--4">
                  {indicadores.slice(0, 4).map((i) => (
                    <Indicador key={i.nombre} {...i} />
                  ))}
                </div>
                <div className="indicadores indicadores--3">
                  {indicadores.slice(4).map((i) => (
                    <Indicador key={i.nombre} {...i} />
                  ))}
                </div>
              </>
            )}
          </Desplegable>

          <Desplegable
            titulo="Datos en los que se basan las recomendaciones"
            descripcion="Información técnica detrás de cada recomendación: las métricas y los valores que usamos para generarla."
          >
            {detalle.length === 0 ? (
              <p>Todavía no hay recomendaciones generadas para tu sitio.</p>
            ) : (
              <div className="tabla" role="table" aria-label="Datos de las recomendaciones">
                <div className="tabla__fila tabla__fila--encabezado" role="row">
                  <span className="tabla__celda tabla__celda--rec" role="columnheader">Recomendación</span>
                  <span className="tabla__celda tabla__celda--datos" role="columnheader">Datos asociados</span>
                </div>
                {detalle.map((r) => (
                  <div key={r.id} className="tabla__fila" role="row">
                    <div className={`tabla__celda tabla__celda--rec recomendacion--${r.prioridad}`} role="cell">
                      <span className="indicador indicador--chico" aria-hidden="true" />
                      <span className="tabla__titulo">{r.titulo}</span>
                    </div>
                    <dl className="tabla__celda tabla__celda--datos lista-datos" role="cell">
                      {r.datos.map(([etiqueta, valor]) => (
                        <div key={etiqueta} className="lista-datos__par">
                          <dt>{etiqueta}</dt>
                          <dd>{valor}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            )}
          </Desplegable>
        </div>
      )}
    </Layout>
  );
}
