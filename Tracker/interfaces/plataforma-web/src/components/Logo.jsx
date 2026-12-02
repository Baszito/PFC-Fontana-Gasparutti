export const NOMBRE_SISTEMA = "Nexora";

// Isotipo: cuadrado oscuro con tres barras que suben.
const BARRAS = [
  { left: 9, height: 12 },
  { left: 19, height: 20 },
  { left: 29, height: 28 },
];

export default function Logo() {
  return (
    <div className="logo">
      <div className="logo__marca" aria-hidden="true">
        {BARRAS.map((b) => (
          <span key={b.left} className="logo__barra" style={{ left: b.left, height: b.height }} />
        ))}
      </div>
      <p className="logo__nombre">{NOMBRE_SISTEMA}</p>
    </div>
  );
}
