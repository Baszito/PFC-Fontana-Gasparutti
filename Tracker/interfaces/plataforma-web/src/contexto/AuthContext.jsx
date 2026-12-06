import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

function leerGuardado() {
  try {
    return JSON.parse(localStorage.getItem("usuario"));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerGuardado);

  const iniciarSesion = (u) => {
    localStorage.setItem("usuario", JSON.stringify(u));
    setUsuario(u);
  };

  // Mezcla datos nuevos en el usuario (conserva el token) y los guarda
  const actualizarUsuario = (cambios) => {
    const nuevo = { ...usuario, ...cambios };
    localStorage.setItem("usuario", JSON.stringify(nuevo));
    setUsuario(nuevo);
  };

  const cerrarSesion = () => {
    localStorage.removeItem("usuario");
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, actualizarUsuario, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);