import { useState } from "react";
import Logo from "../components/Logo.jsx";
import InputField from "../components/InputField.jsx";
import Checkbox from "../components/Checkbox.jsx";
import Button from "../components/Button.jsx";

export default function Registro({ onIrALogin }) {
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError("");

    const form = e.currentTarget;
    const datos = new FormData(form);
    const email = datos.get("email");
    const password = datos.get("password");
    const confirmar = datos.get("confirmarPassword");

    if (password.length < 8) return setError("La contraseña debe tener mínimo 8 caracteres");
    if (password !== confirmar) return setError("Las contraseñas no coinciden");

    try {
      setCargando(true);
      const res = await fetch("/api/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "No se pudo crear la cuenta");

      form.reset();
      onIrALogin(); // vuelve al login
    } catch {
      setError("No se pudo conectar con el servidor");
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="auth">
      <Logo />
      <form className="auth__form" onSubmit={manejarEnvio} aria-label="Crear cuenta">
        <InputField label="Nombre *" name="nombre" placeholder="Ingresa tu nombre" autoComplete="given-name" required />
        <InputField label="Apellido *" name="apellido" placeholder="Ingresa tu apellido" autoComplete="family-name" required />
        <InputField label="Correo electrónico *" type="email" name="email" placeholder="nombre@empresa.com" autoComplete="email" required />
        <InputField label="Contraseña *" type="password" name="password" placeholder="Mínimo 8 caracteres" autoComplete="new-password" required />
        <InputField label="Confirmar contraseña *" type="password" name="confirmarPassword" placeholder="Repite tu contraseña" autoComplete="new-password" required />
        <Checkbox name="terminos" required>
          Acepto los Términos y condiciones
        </Checkbox>
        <Checkbox name="privacidad" required>
          Acepto la Política de privacidad
        </Checkbox>

        {error && <p role="alert" style={{ color: "crimson" }}>{error}</p>}

        <Button type="submit">{cargando ? "Creando..." : "Crear cuenta"}</Button>
        <Button type="button" variant="neutro" onClick={onIrALogin}>
          Ya tengo una cuenta
        </Button>
      </form>
    </main>
  );
}