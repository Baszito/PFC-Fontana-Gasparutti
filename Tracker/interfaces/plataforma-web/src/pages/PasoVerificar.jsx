import { useState } from "react";
import Button from "../components/Button.jsx";
import { post } from "../api.js";

// Paso 4: comprueba si ya llegaron datos. "Finalizar" queda bloqueado hasta que lleguen.
export default function PasoVerificar({ usuario, onAtras, onFinalizado }) {
  const [estado, setEstado] = useState("inicial"); // inicial | verificando | conectado | sin_datos | error
  const [recibidos, setRecibidos] = useState(0);
  const [error, setError] = useState("");
  const [finalizando, setFinalizando] = useState(false);

  const verificar = async () => {
    setEstado("verificando");
    setError("");
    const r = await post("/api/instalacion/verificar", { id: usuario.id });
    if (!r.ok) { setError(r.error); return setEstado("error"); }
    setRecibidos(r.data.recibidos);
    setEstado(r.data.conectado ? "conectado" : "sin_datos");
  };

  const finalizar = async () => {
    setFinalizando(true);
    const r = await post("/api/instalacion/finalizar", { id: usuario.id });
    setFinalizando(false);
    if (!r.ok) { setError(r.error); return setEstado("error"); }
    onFinalizado();
  };

  const conectado = estado === "conectado";

  return (
    <>
      <div className={`estado-conexion ${conectado ? "estado-conexion--ok" : "estado-conexion--espera"}`} role="status">
        {conectado
          ? `¡Conectado! Recibimos ${recibidos} registros de tu sitio.`
          : estado === "verificando" ? "Verificando..."
          : "Todavía no recibimos datos de tu sitio."}
      </div>
      {!conectado && (
        <p className="seccion__descripcion">
          Abre tu sitio en el navegador (con el código ya pegado) y navega por un par de páginas. Luego pulsa "Verificar conexión".
        </p>
      )}
      {estado === "error" && <p role="alert" className="mensaje mensaje--error">{error}</p>}

      <div className="instalacion__acciones">
        <Button variant="neutro" className="boton--auto" onClick={onAtras}>Atrás</Button>
        <Button variant="neutro" className="boton--auto" onClick={verificar}>Verificar conexión</Button>
        <Button className="boton--auto" onClick={finalizar} disabled={!conectado || finalizando}>
          {finalizando ? "Finalizando..." : "Finalizar"}
        </Button>
      </div>
    </>
  );
}
