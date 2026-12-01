export default function Checkbox({ children, name, required = false }) {
  return (
    <label className="casilla">
      <input className="casilla__entrada" type="checkbox" name={name} required={required} />
      <span>{children}</span>
    </label>
  );
}
