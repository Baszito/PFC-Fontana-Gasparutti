import { useState } from "react";
import Login from "./pages/Login.jsx";
import Registro from "./pages/Registro.jsx";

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

  const cerrarSesion = () => {
    localStorage.removeItem("usuario");
    setUsuario(null);
    setPantalla("login");
  };

  // Sesión iniciada: acá va tu pantalla principal
  if (usuario) {
    return (
      <main className="auth">
        <h1>Bienvenido, {usuario.email}</h1>
        <button onClick={cerrarSesion}>Cerrar sesión</button>
      </main>
    );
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
