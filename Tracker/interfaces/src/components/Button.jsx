// variant: "primario" | "neutro"
export default function Button({ children, variant = "primario", type = "button", onClick }) {
  return (
    <button type={type} className={`boton boton--${variant}`} onClick={onClick}>
      {children}
    </button>
  );
}
