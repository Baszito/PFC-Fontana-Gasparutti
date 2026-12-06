// Tema de la aplicación: "claro" y "oscuro".
// Se guarda en este navegador y se aplica con <html data-tema="...">, que usa styles/tema.css.
const CLAVE = "tema";

export function leerTema() {
  try {
    return localStorage.getItem(CLAVE) === "oscuro" ? "oscuro" : "claro";
  } catch {
    return "claro";
  }
}

export function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
  try {
    localStorage.setItem(CLAVE, tema);
  } catch {
    /* sin almacenamiento disponible: el tema vale solo para esta visita */
  }
}
