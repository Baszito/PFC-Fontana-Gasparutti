import Sidebar from "./Sidebar.jsx";

// Estructura común de Básica, Avanzada y Ajustes: sidebar fijo + contenido.
// ancho: "normal" (860px) | "ancho" (1041px, para Avanzada)
export default function Layout({ activo, onNavegar, onCerrarSesion, titulo, subtitulo, ancho = "normal", children }) {
  return (
    <div className="app">
      <Sidebar activo={activo} onNavegar={onNavegar} onCerrarSesion={onCerrarSesion} />
      <main className={`contenido contenido--${ancho}`}>
        <header className="contenido__cabecera">
          <h1 className="contenido__titulo">{titulo}</h1>
          <p className="contenido__subtitulo">{subtitulo}</p>
        </header>
        {children}
      </main>
    </div>
  );
}
