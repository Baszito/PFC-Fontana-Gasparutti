import { useEffect, useState } from "react";
import Button from "../components/Button.jsx";
import BloqueCodigo from "../components/BloqueCodigo.jsx";

// Paso 2: el <script> que el cliente pega en su sitio. El data-site-id es el id de su cuenta.
export default function PasoCodigo({ usuario, onAtras, onContinuar }) {
  const [trackerUrl, setTrackerUrl] = useState(undefined); // undefined = cargando, null = sin configurar

  useEffect(() => {
    fetch("/api/instalacion/config")
      .then((r) => r.json())
      .then((d) => setTrackerUrl(d.trackerUrl))
      .catch(() => setTrackerUrl(null));
  }, []);

  const base = trackerUrl || "https://TU-SERVIDOR";
  const codigo = `<script src="${base}/tracker.js" data-site-id="${usuario.id}"></script>`;

  return (
    <>
      <BloqueCodigo codigo={codigo} />
      {trackerUrl === null && (
        <p className="mensaje mensaje--error" role="alert">
          Falta configurar la variable TRACKER_URL en el servidor. Reemplaza TU-SERVIDOR por la dirección donde está publicado tracker.js.
        </p>
      )}
      <div className="instalacion__acciones">
        <Button variant="neutro" className="boton--auto" onClick={onAtras}>Atrás</Button>
        <Button className="boton--auto" onClick={onContinuar}>Continuar</Button>
      </div>
    </>
  );
}
