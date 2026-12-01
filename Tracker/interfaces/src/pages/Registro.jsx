import Logo from "../components/Logo.jsx";
import InputField from "../components/InputField.jsx";
import Checkbox from "../components/Checkbox.jsx";
import Button from "../components/Button.jsx";

// Solo visual: no valida ni crea la cuenta. Lucas conecta el envío del formulario.
export default function Registro({ onIrALogin }) {
  const manejarEnvio = (e) => e.preventDefault();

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
        <Button type="submit">Crear cuenta</Button>
        <Button variant="neutro" onClick={onIrALogin}>
          Ya tengo una cuenta
        </Button>
      </form>
    </main>
  );
}
