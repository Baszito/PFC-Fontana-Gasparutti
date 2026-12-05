// Inserta recomendaciones de PRUEBA en PruebaBBDD.recomendaciones
// Uso: mongosh --file insertar-recomendaciones.js
// Todos los documentos llevan prueba:true para poder borrarlos después.

const bd = db.getSiblingDB("PruebaBBDD");
const siteId = "6b12d24e431a8a97e8393279";

// Período ACTUAL (el que debería mostrar la pantalla)
const periodoActual = { desde: new Date("2026-11-01"), hasta: new Date("2026-11-30") };
const generacionActual = new Date("2026-12-01T10:00:00Z");

// Período ANTERIOR (no debería aparecer en pantalla)
const periodoAnterior = { desde: new Date("2026-10-01"), hasta: new Date("2026-10-31") };
const generacionAnterior = new Date("2026-11-01T10:00:00Z");

const actuales = [
  ["alta", "El tráfico del sitio cayó 32% respecto del período anterior.",
   "Revisar campañas y publicaciones recientes y recuperar los canales que dejaron de traer visitas."],
  ["alta", "Un grupo grande de visitantes (41%) se va casi enseguida.",
   "Revisar la velocidad de carga y que la primera pantalla comunique rápido lo que ofrece el sitio."],
  ["alta", "Un recorrido muy común termina en /carrito, la página donde más visitas se van: Inicio → Productos → Carrito.",
   "Simplificar el carrito y mostrar los costos de envío antes de llegar a esa página."],
  ["media", "Para llegar a /contacto los visitantes necesitan al menos 4 pasos.",
   "Agregar un acceso directo a /contacto desde el menú principal."],
  ["media", "La mayoría de las visitas (68%) llega desde un celular.",
   "Revisar que el sitio se vea y funcione bien en pantallas pequeñas."],
  ["media", "Gran parte de tus visitantes (74%) viene de un solo origen: Instagram.",
   "Sumar otros canales de captación para no depender de una sola red."],
  ["media", "Hay un grupo que explora mucho pero no compra (22%).",
   "Ofrecer incentivos o recordatorios a quienes exploran pero no compran."],
  ["baja", "La mayoría de las visitas (62%) entra por una sola página: /inicio.",
   "Reforzar otras páginas de entrada con contenido atractivo."],
  ["baja", "Quienes visitan Zapatillas suelen visitar también Medias (confianza 64%).",
   "Mostrar Medias como producto sugerido en la página de Zapatillas."],
  ["baja", "Un recorrido frecuente termina en compra: Inicio → Ofertas → Carrito → Pago.",
   "Replicar ese recorrido en otras secciones del sitio."],
];

const anteriores = [
  ["alta", "[PERÍODO ANTERIOR] Esta recomendación no debería verse en pantalla.", "Ignorar."],
  ["media", "[PERÍODO ANTERIOR] Esta tampoco debería verse.", "Ignorar."],
];

const sev = { alta: 0.9, media: 0.6, baja: 0.3 };

const armar = (lista, periodo, fechaGeneracion, prefijo) =>
  lista.map(([prioridad, texto, accion], i) => ({
    siteId,
    id: `${prefijo}-${i + 1}`,
    posicion: i + 1,
    prioridad,
    severidad: sev[prioridad],
    principal: i === 0,
    mejorada: { texto, accion },
    periodo,
    fechaGeneracion,
    prueba: true,
  }));

const docs = [
  ...armar(actuales, periodoActual, generacionActual, "act"),
  ...armar(anteriores, periodoAnterior, generacionAnterior, "ant"),
];

const r = bd.recomendaciones.insertMany(docs);
print(`Insertados: ${Object.keys(r.insertedIds).length}`);

// Para borrar los datos de prueba después:
// db.getSiblingDB("PruebaBBDD").recomendaciones.deleteMany({ prueba: true })
