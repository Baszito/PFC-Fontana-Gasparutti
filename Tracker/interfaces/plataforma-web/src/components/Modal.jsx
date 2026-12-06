import { useEffect, useRef } from "react";

// Ventana de confirmación sobre el contenido. Usa <dialog>, que ya resuelve el foco y la tecla Esc.
export default function Modal({ titulo, onCerrar, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (dialogo && !dialogo.open) dialogo.showModal();
    return () => dialogo?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-label={titulo}
      onCancel={(e) => {
        e.preventDefault();
        onCerrar();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onCerrar(); // clic en el fondo oscuro
      }}
    >
      <div className="modal__contenido">
        <h2 className="seccion__titulo">{titulo}</h2>
        {children}
      </div>
    </dialog>
  );
}
