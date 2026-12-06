import { useState } from "react";
import Button from "../components/Button.jsx";
import { post } from "../api.js";

// Paso 1: nombre y dirección del sitio. Guarda en la API y avisa con onListo(datosGuardados).
export default function PasoDatos({ usuario, onListo }) {
  const [nombre, setNombre] = useState(usuario?.nombre || "");
  const [url, setUrl] = useState(usuario?.url || "");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setError("");
    if (!nombre.trim()) return setError("Ingresa el nombre del sitio");
    if (!url.trim()) return setError("Ingresa la dirección del sitio");

    setGuardando(true);
    const r = await post("/api/instalacion/datos", { id: usuario?.id, nombre, url });
    setGuardando(false);

    if (!r.ok) return setError(r.error);
    onListo({ nombre: r.data.nombre, url: r.data.url });
  };

  return (
    <form className="instalacion__formulario" onSubmit={enviar}>
      <div className="campo">
        <label className="campo__etiqueta" htmlFor="sitio-nombre">Nombre del sitio</label>
        <input
          id="sitio-nombre"
          className="campo__entrada"
          name="nombre"
          placeholder="Ej: Mi tienda"
          maxLength={80}
          autoComplete="organization"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
      </div>
      <div className="campo">
        <label className="campo__etiqueta" htmlFor="sitio-url">Dirección del sitio (URL)</label>
        <input
          id="sitio-url"
          className="campo__entrada"
          name="url"
          type="text"
          inputMode="url"
          placeholder="https://www.mitienda.com"
          autoComplete="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />
      </div>

      {error && <p role="alert" className="mensaje mensaje--error">{error}</p>}

      <div className="instalacion__acciones">
        <Button type="submit" variant="primario" className="boton--auto">
          {guardando ? "Guardando..." : "Continuar"}
        </Button>
      </div>
    </form>
  );
}
