import { useState } from "react";
import Layout from "../components/Layout.jsx";
import InputField from "../components/InputField.jsx";
import Button from "../components/Button.jsx";
import { IconoSol, IconoLuna } from "../components/Iconos.jsx";

// Solo visual: el cambio de tema, de contraseña y el reinicio los conecta Lucas.
export default function Ajustes({ onNavegar, onCerrarSesion }) {
  const [tema, setTema] = useState("claro");

  return (
    <Layout
      activo="ajustes"
      onNavegar={onNavegar}
      onCerrarSesion={onCerrarSesion}
      titulo="Ajustes"
      subtitulo="Administra tu cuenta y la apariencia de la aplicación."
    >
      <div className="secciones">
        <section className="seccion">
          <div className="seccion__encabezado">
            <h2 className="seccion__titulo">Cambiar contraseña</h2>
            <p className="seccion__descripcion">Elige una contraseña nueva para tu cuenta.</p>
          </div>
          <form className="seccion__formulario" onSubmit={(e) => e.preventDefault()}>
            <InputField label="Contraseña actual" type="password" name="actual" placeholder="Ingresa tu contraseña actual" autoComplete="current-password" />
            <InputField label="Contraseña nueva" type="password" name="nueva" placeholder="Mínimo 8 caracteres" autoComplete="new-password" />
            <InputField label="Confirmar contraseña nueva" type="password" name="confirmar" placeholder="Repite la contraseña nueva" autoComplete="new-password" />
            <div className="seccion__acciones">
              <Button type="submit" variant="primario" className="boton--auto">Guardar cambios</Button>
            </div>
          </form>
        </section>

        <section className="seccion">
          <div className="seccion__encabezado">
            <h2 className="seccion__titulo">Tema</h2>
            <p className="seccion__descripcion">Elige cómo quieres ver la aplicación.</p>
          </div>
          <div className="selector-tema" role="radiogroup" aria-label="Tema">
            <button
              type="button"
              role="radio"
              aria-checked={tema === "claro"}
              className={`selector-tema__opcion${tema === "claro" ? " selector-tema__opcion--activa" : ""}`}
              onClick={() => setTema("claro")}
            >
              <IconoSol />
              Claro
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={tema === "oscuro"}
              className={`selector-tema__opcion${tema === "oscuro" ? " selector-tema__opcion--activa" : ""}`}
              onClick={() => setTema("oscuro")}
            >
              <IconoLuna />
              Oscuro
            </button>
          </div>
        </section>

        <section className="seccion">
          <div className="seccion__encabezado">
            <h2 className="seccion__titulo">Reiniciar instalación</h2>
            <p className="seccion__descripcion">
              Vuelve a ejecutar el asistente de instalación desde el principio. Ten en cuenta que esto borrará los datos ya recolectados.
            </p>
          </div>
          <div className="seccion__acciones">
            <Button variant="neutro" className="boton--auto">Reiniciar instalación</Button>
          </div>
        </section>
      </div>
    </Layout>
  );
}
