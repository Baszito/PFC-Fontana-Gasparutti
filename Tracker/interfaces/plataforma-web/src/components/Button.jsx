// variant: "primario" | "neutro"
// className: para sumar modificadores, por ejemplo "boton--auto" (ancho según el contenido)
export default function Button({ children, variant = "primario", type = "button", onClick, className = "", disabled = false }) {
  return (
    <button type={type} className={`boton boton--${variant} ${className}`.trim()} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
