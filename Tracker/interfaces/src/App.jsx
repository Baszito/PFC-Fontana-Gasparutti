import { useState } from "react";
import Login from "./pages/Login.jsx";
import Registro from "./pages/Registro.jsx";

// Navegación mínima entre pantallas, solo para ver el diseño.
// Lucas puede reemplazarla por react-router cuando conecte el resto de la app.
export default function App() {
  const [pantalla, setPantalla] = useState("login");

  return pantalla === "login" ? (
    <Login onIrARegistro={() => setPantalla("registro")} />
  ) : (
    <Registro onIrALogin={() => setPantalla("login")} />
  );
}
