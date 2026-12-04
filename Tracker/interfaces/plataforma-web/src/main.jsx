import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";   // variables
import "./styles/global.css";   // reset + base
import "./styles/app.css";      // pantallas con sidebar (Básica, Avanzada, Ajustes)
import App from "./App.jsx";
import { AuthProvider } from "./contexto/AuthContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>
);