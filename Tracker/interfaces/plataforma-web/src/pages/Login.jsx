import { useState } from "react";
import Logo from "../components/Logo.jsx";
import InputField from "../components/InputField.jsx";
import Button from "../components/Button.jsx";
import TextLink from "../components/TextLink.jsx";

export default function Login({ onIrARegistro, onLoginExitoso }) {
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError("");

    const datos = new FormData(e.currentTarget);
    const email = datos.get("email");
    const password = datos.get("password");

    try {
      setCargando(true);
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "No se pudo iniciar sesión");

      //localStorage.setItem("usuario", JSON.stringify(data.usuario));
      onLoginExitoso?.({ ...data.usuario, token: data.token }); // avisa al padre (App.jsx)
    } catch {
      setError("No se pudo conectar con el servidor");
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="auth">
      <Logo />
      <form className="auth__form" onSubmit={manejarEnvio} aria-label="Iniciar sesión">
        <InputField label="Correo electrónico" type="email" name="email" placeholder="nombre@empresa.com" autoComplete="email" required />
        <InputField label="Contraseña" type="password" name="password" placeholder="Ingresa tu contraseña" autoComplete="current-password" required />

        {error && <p role="alert" style={{ color: "crimson" }}>{error}</p>}

        <Button type="submit">{cargando ? "Ingresando..." : "Iniciar sesión"}</Button>
        <TextLink>¿Olvidaste tu contraseña?</TextLink>
        <Button type="button" variant="neutro" onClick={onIrARegistro}>
          Crear cuenta
        </Button>
      </form>
    </main>
  );
}