import { useId } from "react";

export default function InputField({ label, type = "text", placeholder, name, autoComplete, required = false }) {
  const id = useId();
  return (
    <div className="campo">
      <label className="campo__etiqueta" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="campo__entrada"
        type={type}
        name={name}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
      />
    </div>
  );
}
