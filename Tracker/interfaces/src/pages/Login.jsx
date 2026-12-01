import Logo from "../components/Logo.jsx";
import InputField from "../components/InputField.jsx";
import Button from "../components/Button.jsx";
import TextLink from "../components/TextLink.jsx";

// Solo visual: no valida ni inicia sesión. Lucas conecta el envío del formulario.
export default function Login({ onIrARegistro }) {
  const manejarEnvio = (e) => e.preventDefault();

  return (
    <main className="auth">
      <Logo />
      <form className="auth__form" onSubmit={manejarEnvio} aria-label="Iniciar sesión">
        <InputField label="Correo electrónico" type="email" name="email" placeholder="nombre@empresa.com" autoComplete="email" />
        <InputField label="Contraseña" type="password" name="password" placeholder="Ingresa tu contraseña" autoComplete="current-password" />
        <Button type="submit">Iniciar sesión</Button>
        <TextLink>¿Olvidaste tu contraseña?</TextLink>
        <Button variant="neutro" onClick={onIrARegistro}>
          Crear cuenta
        </Button>
      </form>
    </main>
  );
}
