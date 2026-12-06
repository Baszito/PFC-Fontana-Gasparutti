// Barra de pasos del asistente. actual: 1..N. Los anteriores se muestran como hechos (✓).
export default function Pasos({ pasos, actual }) {
  return (
    <ol className="pasos" aria-label="Pasos de la instalación">
      {pasos.map((nombre, i) => {
        const n = i + 1;
        const estado = n < actual ? "hecho" : n === actual ? "actual" : "pendiente";
        return (
          <li key={nombre} className={`pasos__item pasos__item--${estado}`} aria-current={estado === "actual" ? "step" : undefined}>
            <span className="pasos__circulo">{estado === "hecho" ? "✓" : n}</span>
            <span className="pasos__nombre">{nombre}</span>
          </li>
        );
      })}
    </ol>
  );
}
