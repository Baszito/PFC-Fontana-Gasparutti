import { useState } from "react";
import Button from "./Button.jsx";

// Muestra un fragmento de código con botón "Copiar".
export default function BloqueCodigo({ codigo, etiqueta = "Copiar código" }) {
  const [copiado, setCopiado] = useState(false);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(codigo);
    } catch {
      // Sin permiso de portapapeles (por ejemplo en http que no es localhost): copia con un textarea temporal
      const t = document.createElement("textarea");
      t.value = codigo;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <div className="bloque-codigo">
      <pre className="bloque-codigo__texto"><code>{codigo}</code></pre>
      <Button variant="neutro" className="boton--auto" onClick={copiar}>{copiado ? "¡Copiado!" : etiqueta}</Button>
    </div>
  );
}
