import { useState } from "react";
import Logo from "../components/Logo.jsx";
import Pasos from "../components/Pasos.jsx";
import TextLink from "../components/TextLink.jsx";
import PasoDatos from "./PasoDatos.jsx";
import PasoCodigo from "./PasoCodigo.jsx";
import PasoObjetivos from "./PasoObjetivos.jsx";
import PasoVerificar from "./PasoVerificar.jsx";
import "../styles/instalacion.css";

const PASOS = ["Datos del sitio", "Código", "Objetivos", "Verificar"];

const TEXTOS = {
  1: ["Datos del sitio", "Cuéntanos qué sitio vas a analizar."],
  2: ["Código de recoleccion", "Pega esta línea justo antes de </body> en el html de todas las paginas de tu sitio."],
3: ["Objetivos de tu sitio", "Marca tus botones importantes y sabrás cuántas visitas compran, se suscriben o te escriben."],
  4: ["Verificar conexión", "Comprueba que tu sitio ya está enviando datos."],
};

// Asistente de instalación (se muestra a las cuentas nuevas y tras "Reiniciar instalación").
export default function Instalacion({ usuario, onUsuarioActualizado, onCerrarSesion }) {
  const [paso, setPaso] = useState(1);
  const [titulo, descripcion] = TEXTOS[paso];

  return (
    <main className="instalacion">
      <Logo />
      <header className="instalacion__cabecera">
        <h1 className="instalacion__titulo">Instalación</h1>
        <p className="instalacion__subtitulo">Sigue estos pasos para empezar a conocer como funciona tu sitio.</p>
      </header>

      <Pasos pasos={PASOS} actual={paso} />

      <section className="instalacion__tarjeta">
        <div className="instalacion__encabezado">
          <h2 className="seccion__titulo">{titulo}</h2>
          <p className="seccion__descripcion">{descripcion}</p>
        </div>

        {paso === 1 && (
          <PasoDatos
            usuario={usuario}
            onListo={(datos) => {
              onUsuarioActualizado(datos);   // nombre y url ya quedan en la sesión
              setPaso(2);
            }}
          />
        )}

        {paso === 2 && <PasoCodigo usuario={usuario} onAtras={() => setPaso(1)} onContinuar={() => setPaso(3)} />}
        {paso === 3 && <PasoObjetivos onAtras={() => setPaso(2)} onContinuar={() => setPaso(4)} />}
        {paso === 4 && (
          <PasoVerificar
            usuario={usuario}
            onAtras={() => setPaso(3)}
            onFinalizado={() => onUsuarioActualizado({ instalado: true })}   // App pasa solo a Diagnóstico
          />
        )}
      </section>

      <TextLink onClick={onCerrarSesion}>Cerrar sesión</TextLink>
    </main>
  );
}
