import Layout from "../components/Layout.jsx";
import Desplegable from "../components/Desplegable.jsx";
import { INDICADORES, RECOMENDACIONES } from "../datos/ejemplo.js";

function Indicador({ nombre, valor, variacion, tendencia, bueno }) {
  const flecha = tendencia === "sube" ? "↑" : "↓";
  return (
    <div className="indicador-dato">
      <span className="indicador-dato__nombre">{nombre}</span>
      <span className="indicador-dato__valor">{valor}</span>
      <span className={`indicador-dato__variacion ${bueno ? "variacion--buena" : "variacion--mala"}`}>
        {flecha} {variacion}
      </span>
    </div>
  );
}

export default function Avanzada({ onNavegar, onCerrarSesion }) {
  return (
    <Layout
      activo="avanzada"
      onNavegar={onNavegar}
      onCerrarSesion={onCerrarSesion}
      titulo="Análisis detallado"
      subtitulo="Explora en detalle cómo se comporta tu sitio. Abre cada sección para ver más."
      ancho="ancho"
    >
      <div className="secciones">
        <Desplegable titulo="Datos generales" descripcion="Últimos 30 días, comparado con el período anterior.">
          {/* 4 indicadores en la primera fila y 3 en la segunda */}
          <div className="indicadores indicadores--4">
            {INDICADORES.slice(0, 4).map((i) => (
              <Indicador key={i.nombre} {...i} />
            ))}
          </div>
          <div className="indicadores indicadores--3">
            {INDICADORES.slice(4).map((i) => (
              <Indicador key={i.nombre} {...i} />
            ))}
          </div>
        </Desplegable>

        <Desplegable
          titulo="Datos en los que se basan las recomendaciones"
          descripcion="Información técnica detrás de cada recomendación: las métricas y los valores que usamos para generarla."
        >
          <div className="tabla" role="table" aria-label="Datos de las recomendaciones">
            <div className="tabla__fila tabla__fila--encabezado" role="row">
              <span className="tabla__celda tabla__celda--rec" role="columnheader">Recomendación</span>
              <span className="tabla__celda tabla__celda--datos" role="columnheader">Datos asociados</span>
            </div>
            {RECOMENDACIONES.map((r) => (
              <div key={r.id} className="tabla__fila" role="row">
                <div className={`tabla__celda tabla__celda--rec recomendacion--${r.prioridad}`} role="cell">
                  <span className="indicador indicador--chico" aria-hidden="true" />
                  <span className="tabla__titulo">{r.tituloCorto}</span>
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
        </Desplegable>
      </div>
    </Layout>
  );
}
