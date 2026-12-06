// Datos de PRUEBA para la pantalla Avanzada.
// Uso: mongosh --file datos-prueba-avanzada.js
// Requiere haber corrido antes insertar-recomendaciones.js (ids "act-1" a "act-10").

const bd = db.getSiblingDB("PruebaBBDD");
const siteId = "6b12d24e431a8a97e8393279";

// ---------- 1) Dos documentos de metricas_resumen ----------
const base = {
  siteId,
  fechaDesde: null,
  is_mobilehabitual: true,
  paginaAbandonoHabitual: "/carrito",
  paginaInicioHabitual: "/inicio",
  paisHabitual: "AR",
  paginasPorSesionPromedio: 3.3,
  tasaConversion: 0.02,
  tiempoConversionPromedio: 600,
  metricas_formularios: [],
  prueba: true,
};

const actual = {
  ...base,
  fechaCalculo: new Date("2026-12-01T10:00:00Z"),
  totalSesiones: 12480,
  totalUsuarios: 8215,
  usuariosNuevos: 3940,
  usuariosRecurrentes: 4275,
  duracionSesionPromedio: 134, // segundos
  tasaRebote: 0.47,
  metricas_paginas: [
    { pagina: "/inicio", pageviews: 20000, rageClicks: 0, scrollDepthPromedio: 55, tiempoPromedioPagina: 40, elementos: [] },
    { pagina: "/productos", pageviews: 15000, rageClicks: 0, scrollDepthPromedio: 60, tiempoPromedioPagina: 50, elementos: [] },
    { pagina: "/carrito", pageviews: 6730, rageClicks: 0, scrollDepthPromedio: 70, tiempoPromedioPagina: 30, elementos: [] },
  ], // suma = 41730
};

const anterior = {
  ...base,
  fechaCalculo: new Date("2026-11-01T10:00:00Z"),
  totalSesiones: 11556,
  totalUsuarios: 7824,
  usuariosNuevos: 4477,
  usuariosRecurrentes: 3654,
  duracionSesionPromedio: 143,
  tasaRebote: 0.46,
  metricas_paginas: [
    { pagina: "/inicio", pageviews: 19500, rageClicks: 0, scrollDepthPromedio: 55, tiempoPromedioPagina: 40, elementos: [] },
    { pagina: "/productos", pageviews: 14800, rageClicks: 0, scrollDepthPromedio: 60, tiempoPromedioPagina: 50, elementos: [] },
    { pagina: "/carrito", pageviews: 6215, rageClicks: 0, scrollDepthPromedio: 70, tiempoPromedioPagina: 30, elementos: [] },
  ], // suma = 40515
};

bd.metricas_resumen.insertMany([actual, anterior]);
print("metricas_resumen: 2 documentos insertados");

// ---------- 2) Evidencia para las recomendaciones de prueba ----------
// Campos de evidencia: actual, anterior, pagina, pais, proporcion, valor, variacion
const evidencias = {
  "act-1": { actual: 8490, anterior: 12485, variacion: -0.32 },
  "act-2": { valor: 5117, proporcion: 0.41 },
  "act-3": { pagina: "/carrito", valor: 1870, proporcion: 0.63 },
  "act-4": { pagina: "/contacto", valor: 4 },
  "act-5": { valor: 8486, proporcion: 0.68 },
  "act-6": { valor: 9235, proporcion: 0.74 },
  "act-7": { valor: 1800, proporcion: 0.22 },
  "act-8": { pagina: "/inicio", valor: 7738, proporcion: 0.62 },
  "act-9": { proporcion: 0.64 },
  "act-10": { valor: 940 },
};

const ops = Object.entries(evidencias).map(([id, evidencia]) => ({
  updateOne: { filter: { siteId, id }, update: { $set: { evidencia } } },
}));
const r = bd.recomendaciones.bulkWrite(ops);
print(`recomendaciones actualizadas con evidencia: ${r.modifiedCount}`);

// Para borrar los datos de prueba después:
// db.getSiblingDB("PruebaBBDD").metricas_resumen.deleteMany({ prueba: true })
