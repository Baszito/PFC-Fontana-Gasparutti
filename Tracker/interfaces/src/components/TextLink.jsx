export default function TextLink({ children, onClick }) {
  return (
    <button type="button" className="enlace" onClick={onClick}>
      {children}
    </button>
  );
}
