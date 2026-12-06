import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";   // variables
import "./styles/global.css";   // reset + base
import "./styles/app.css";      // pantallas con sidebar (Básica, Avanzada, Ajustes)
import "./styles/tema.css";     // para lo del tema oscuro
import { leerTema, aplicarTema } from "./tema.js";
import App from "./App.jsx";
import { AuthProvider } from "./contexto/AuthContext.jsx";

aplicarTema(leerTema()); // antes de dibujar, para que no parpadee

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>
);