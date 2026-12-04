import { useState } from "react";
import Login from "./pages/Login.jsx";
import Registro from "./pages/Registro.jsx";
import Basica from "./pages/Basica.jsx";
import Avanzada from "./pages/Avanzada.jsx";
import Ajustes from "./pages/Ajustes.jsx";

function leerUsuarioGuardado() {
  try {
    return JSON.parse(localStorage.getItem("usuario"));
  } catch {
    return null;
  }
}

export default function App() {
  const [usuario, setUsuario] = useState(leerUsuarioGuardado);
  const [pantalla, setPantalla] = useState("login"); // "login" | "registro"
  const [vista, setVista] = useState("basica"); // con sesión: "basica" | "avanzada" | "ajustes"

  const cerrarSesion = () => {
    localStorage.removeItem("usuario");
    setUsuario(null);
    setPantalla("login");
    setVista("basica");
  };

  const navegar = (destino) => {
    setVista(destino);
    window.scrollTo(0, 0);
  };

  // Sesión iniciada: pantallas principales con sidebar
  if (usuario) {
    const props = { onNavegar: navegar, onCerrarSesion: cerrarSesion };
    if (vista === "avanzada") return <Avanzada {...props} />;
    if (vista === "ajustes") return <Ajustes {...props} />;
    return <Basica {...props} />;
  }

  if (pantalla === "registro") {
    return <Registro onIrALogin={() => setPantalla("login")} />;
  }

  return (
    <Login
      onIrARegistro={() => setPantalla("registro")}
      onLoginExitoso={(u) => setUsuario(u)}
    />
  );
}
