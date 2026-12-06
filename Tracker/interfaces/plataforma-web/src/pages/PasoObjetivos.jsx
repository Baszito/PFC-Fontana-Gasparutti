import Button from "../components/Button.jsx";
import BloqueCodigo from "../components/BloqueCodigo.jsx";

// Valores de data-goal que entiende el análisis. El carrito no cuenta como objetivo cumplido: solo ayuda a ver dónde se corta la compra.
const OBJETIVOS = [
  { goal: "compra", titulo: "Compra", detalle: "Botón para comprar. Ej: «Comprar ahora»" },
  { goal: "suscripcion", titulo: "Suscripción", detalle: "Botón para suscribirse. Ej: «Suscribirme»" },
  { goal: "contacto", titulo: "Contacto", detalle: "Botón para enviar una consulta. Ej: «Enviar consulta»" },
  { goal: "agregar_carrito", titulo: "Carrito", detalle: "Botón para añadir al carrito. Ayuda a ver dónde se abandonan las compras" },
];

// Paso 3: es informativo. El cliente copia el texto y lo pega dentro de sus botones.
export default function PasoObjetivos({ onAtras, onContinuar }) {
  return (
    <>
      <p className="seccion__descripcion">
        Copia el texto de cada objetivo y pégalo dentro de tu botón, junto a la palabra <code>button</code>. Así queda:
      </p>
      <pre className="bloque-codigo__texto">
        <code>
          {"<button "}
            <span className="codigo-resaltado">{'data-goal="compra"'}</span>
          {">Comprar ahora</button>"}
        </code>
      </pre>
      <div className="objetivos">
        {OBJETIVOS.map((o) => (
          <div key={o.goal} className="objetivos__fila">
            <div className="objetivos__texto">
              <strong>{o.titulo}</strong>
              <span className="seccion__descripcion">{o.detalle}</span>
            </div>
            <BloqueCodigo codigo={`data-goal="${o.goal}"`} etiqueta="Copiar" />
          </div>
        ))}
      </div>

      <p className="seccion__descripcion">Puedes saltear este paso y hacerlo más tarde.</p>

      <div className="instalacion__acciones">
        <Button variant="neutro" className="boton--auto" onClick={onAtras}>Atrás</Button>
        <Button className="boton--auto" onClick={onContinuar}>Continuar</Button>
      </div>
    </>
  );
}