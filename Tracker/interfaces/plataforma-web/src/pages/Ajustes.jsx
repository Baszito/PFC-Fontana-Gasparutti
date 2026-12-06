import { useState } from "react";
import Layout from "../components/Layout.jsx";
import InputField from "../components/InputField.jsx";
import Button from "../components/Button.jsx";
import Modal from "../components/Modal.jsx";
import { IconoSol, IconoLuna } from "../components/Iconos.jsx";
import { leerTema, aplicarTema } from "../tema.js";
import { post } from "../api.js";

export default function Ajustes({ usuario, onNavegar, onCerrarSesion, onReiniciada }) {
  /* ---------- Tema ---------- */
  const [tema, setTema] = useState(leerTema);
  const elegirTema = (nuevo) => {
    setTema(nuevo);
    aplicarTema(nuevo);
  };

  /* ---------- Cambiar contraseña ---------- */
  const [guardando, setGuardando] = useState(false);
  const [resultadoPass, setResultadoPass] = useState(null); // { ok, texto }

  const cambiarPassword = async (e) => {
    e.preventDefault();
    setResultadoPass(null);
    const form = e.currentTarget;
    const datos = new FormData(form);
    const actual = datos.get("actual");
    const nueva = datos.get("nueva");
    const confirmar = datos.get("confirmar");

    if (nueva.length < 8) return setResultadoPass({ ok: false, texto: "La contraseña nueva debe tener mínimo 8 caracteres" });
    if (nueva !== confirmar) return setResultadoPass({ ok: false, texto: "Las contraseñas nuevas no coinciden" });
    if (nueva === actual) return setResultadoPass({ ok: false, texto: "La contraseña nueva debe ser distinta de la actual" });

    setGuardando(true);
    const r = await post("/api/cambiar-password", { id: usuario?.id, actual, nueva });
    setGuardando(false);

    if (!r.ok) return setResultadoPass({ ok: false, texto: r.error });
    form.reset();
    setResultadoPass({ ok: true, texto: "Contraseña actualizada" });
  };

  /* ---------- Reiniciar instalación ---------- */
  const [confirmando, setConfirmando] = useState(false);
  const [reiniciando, setReiniciando] = useState(false);
  const [errorReinicio, setErrorReinicio] = useState("");
  const [resultadoReinicio, setResultadoReinicio] = useState(null); // { ok, texto }

  const cerrarConfirmacion = () => {
    if (reiniciando) return;
    setConfirmando(false);
    setErrorReinicio("");
  };

  const reiniciar = async (e) => {
    e.preventDefault();
    setErrorReinicio("");
    const password = new FormData(e.currentTarget).get("password");

    setReiniciando(true);
    const r = await post("/api/reiniciar-instalacion", { id: usuario?.id, password });
    setReiniciando(false);

    if (!r.ok) return setErrorReinicio(r.error);
    setConfirmando(false);
    setResultadoReinicio({ ok: true, texto: "Instalación reiniciada. Se borraron los datos recolectados." });
    onReiniciada?.(); // App muestra el asistente de instalación
  };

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
          <form className="seccion__formulario" onSubmit={cambiarPassword}>
            <InputField label="Contraseña actual" type="password" name="actual" placeholder="Ingresa tu contraseña actual" autoComplete="current-password" required />
            <InputField label="Contraseña nueva" type="password" name="nueva" placeholder="Mínimo 8 caracteres" autoComplete="new-password" required />
            <InputField label="Confirmar contraseña nueva" type="password" name="confirmar" placeholder="Repite la contraseña nueva" autoComplete="new-password" required />
            {resultadoPass && (
              <p role={resultadoPass.ok ? "status" : "alert"} className={`mensaje ${resultadoPass.ok ? "mensaje--ok" : "mensaje--error"}`}>
                {resultadoPass.texto}
              </p>
            )}
            <div className="seccion__acciones">
              <Button type="submit" variant="primario" className="boton--auto">
                {guardando ? "Guardando..." : "Guardar cambios"}
              </Button>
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
              onClick={() => elegirTema("claro")}
            >
              <IconoSol />
              Claro
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={tema === "oscuro"}
              className={`selector-tema__opcion${tema === "oscuro" ? " selector-tema__opcion--activa" : ""}`}
              onClick={() => elegirTema("oscuro")}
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
          {resultadoReinicio && (
            <p role="status" className="mensaje mensaje--ok">{resultadoReinicio.texto}</p>
          )}
          <div className="seccion__acciones">
            <Button variant="neutro" className="boton--auto" onClick={() => { setResultadoReinicio(null); setConfirmando(true); }}>
              Reiniciar instalación
            </Button>
          </div>
        </section>
      </div>

      {confirmando && (
        <Modal titulo="¿Reiniciar la instalación?" onCerrar={cerrarConfirmacion}>
          <form className="seccion__formulario" onSubmit={reiniciar}>
            <p className="seccion__descripcion">
              Se borrarán todos los datos recolectados de tu sitio y no se pueden recuperar. Para confirmar, ingresa tu contraseña.
            </p>
            <InputField label="Contraseña" type="password" name="password" placeholder="Ingresa tu contraseña" autoComplete="current-password" required />
            {errorReinicio && <p role="alert" className="mensaje mensaje--error">{errorReinicio}</p>}
            <div className="modal__acciones">
              <Button variant="neutro" className="boton--auto" onClick={cerrarConfirmacion}>Cancelar</Button>
              <Button type="submit" variant="primario" className="boton--auto boton--peligro">
                {reiniciando ? "Borrando..." : "Borrar datos y reiniciar"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
