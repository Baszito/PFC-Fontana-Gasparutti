import { useState } from "react";
import { useAuth } from "./contexto/AuthContext.jsx";
import Login from "./pages/Login.jsx";
import Registro from "./pages/Registro.jsx";
import Basica from "./pages/Basica.jsx";
import Avanzada from "./pages/Avanzada.jsx";
import Ajustes from "./pages/Ajustes.jsx";
import Instalacion from "./pages/Instalacion.jsx";

export default function App() {
  const { usuario, iniciarSesion, actualizarUsuario, cerrarSesion } = useAuth();
  const [pantalla, setPantalla] = useState("login"); // "login" | "registro"
  const [vista, setVista] = useState("basica"); // con sesión: "basica" | "avanzada" | "ajustes"

  const salir = () => {
    cerrarSesion();
    setPantalla("login");
    setVista("basica");
  };

  const navegar = (destino) => {
    setVista(destino);
    window.scrollTo(0, 0);
  };

  // Sesión iniciada: pantallas principales con sidebar
  if (usuario) {
    // Cuentas nuevas (o tras "Reiniciar instalación"): primero el asistente de instalación
    if (usuario.instalado === false) {
      return <Instalacion usuario={usuario} onUsuarioActualizado={actualizarUsuario} onCerrarSesion={salir} />;
    }

    const props = { onNavegar: navegar, onCerrarSesion: salir };
    if (vista === "avanzada") return <Avanzada {...props} />;
    if (vista === "ajustes") return <Ajustes usuario={usuario} onReiniciada={() => actualizarUsuario({ instalado: false })} {...props} />;
    return <Basica {...props} />;
  }

  if (pantalla === "registro") {
    return <Registro onIrALogin={() => setPantalla("login")} />;
  }

  return (
    <Login
      onIrARegistro={() => setPantalla("registro")}
      onLoginExitoso={iniciarSesion}
    />
  );
}