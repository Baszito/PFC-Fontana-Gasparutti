// ================= CONFIGURACIÓN: cambia estas dos líneas y vuelve a correr el script =================
const RECS = "sin_accion";        // escenario de recomendaciones (ver ESCENARIOS_RECS)
const METRICAS = "mejoran";   // escenario de métricas (ver ESCENARIOS_METRICAS)
// ======================================================================================================

db = db.getSiblingDB("PruebaBBDD");
const SITE = "6b174c19a666c55de22537b7";

// Para ver Básica y Avanzada la cuenta tiene que estar instalada.
// (Para los casos del asistente de instalación, cambia true por false.)
db.sitios.updateOne(
  { _id: ObjectId(SITE) },
  { $set: { instalado: true, nombre: "Sitio de prueba", url: "https://pruebas.com" } }
);

const ahora = new Date();
const dias = (n) => new Date(ahora.getTime() - n * 86400000);
const PERIODO_ACTUAL = { desde: dias(30), hasta: ahora };
const PERIODO_ANTERIOR = { desde: dias(60), hasta: dias(30) };

/* ---------------- Recomendaciones ---------------- */
const TEXTOS = [
  ["El tráfico del sitio cayó 33% respecto del período anterior.", "Revisa las campañas y los canales que traían visitas en el período anterior."],
  ["Están llegando menos visitantes nuevos que en el período anterior (33% menos).", "Refuerza las acciones de captación: anuncios, redes y posicionamiento."],
  ["La mayoría de las visitas (70%) entra por una sola página: /home.", "Optimiza otras páginas de entrada y enlázalas desde canales externos."],
  ["Casi todas las visitas (90%) provienen de AR.", "Evalúa campañas dirigidas a otros países."],
  ["La mayoría de las visitas (70%) llega desde un celular.", "Verifica que el sitio se vea y funcione bien en pantallas chicas."],
  ["La mayoría de las visitas (70%) llega desde un ordenador.", "Revisa que la versión de escritorio aproveche el espacio disponible."],
  ["La tasa de rebote es alta (65%).", "Mejora el contenido de la página de entrada para que los visitantes sigan navegando."],
  ["Pocas visitas llegan a comprar (2%).", "Simplifica el camino hasta el botón de compra."],
  ["Muchos usuarios agregan al carrito pero no compran.", "Revisa el paso de pago y los costos de envío."],
  ["La duración promedio de la sesión es baja (45 s).", "Agrega contenido que invite a quedarse más tiempo."],
];
const SEVERIDAD = { alta: 3, media: 2, baja: 1 };

function rec(i, prioridad, extra = {}) {
  const [texto, accion] = TEXTOS[(i - 1) % TEXTOS.length];
  return {
    siteId: SITE,
    fechaGeneracion: ahora,
    periodo: PERIODO_ACTUAL,
    posicion: i,
    severidad: SEVERIDAD[prioridad],
    prioridad,
    mejorada: { texto, accion },
    evidencia: { pagina: "/home", pais: "AR", valor: 100 * i, actual: 400, anterior: 600, variacion: -0.33, proporcion: 0.7 },
    ...extra,
  };
}
const ROTAR = ["alta", "media", "baja"];

const ESCENARIOS_RECS = {
  sin_recomendaciones: () => [],                                              // caso 14
  pocas: () => [rec(1, "alta"), rec(2, "media"), rec(3, "baja")],             // caso 15
  diez: () => Array.from({ length: 10 }, (_, i) => rec(i + 1, ROTAR[i % 3])), // caso 16
  solo_altas: () => Array.from({ length: 5 }, (_, i) => rec(i + 1, "alta")),  // caso 17
  solo_bajas: () => Array.from({ length: 5 }, (_, i) => rec(i + 1, "baja")),  // caso 18
  mezcla: () => ["baja", "alta", "media", "alta", "baja", "media"].map((p, i) => rec(i + 1, p)), // casos 19, 22, 33
  varios_periodos: () => [                                                    // caso 20
    rec(1, "alta"), rec(2, "media"), rec(3, "baja"),
    ...[1, 2].map((i) => rec(i, "alta", {
      periodo: PERIODO_ANTERIOR,
      fechaGeneracion: dias(30),
      mejorada: { texto: `(Período anterior) ${TEXTOS[i - 1][0]}`, accion: TEXTOS[i - 1][1] },
    })),
  ],
  sin_texto_mejorado: () => { const r = rec(2, "media"); delete r.mejorada.texto; return [rec(1, "alta"), r, rec(3, "baja")]; }, // caso 21
  sin_accion: () => { const r = rec(2, "media"); delete r.mejorada.accion; return [rec(1, "alta"), r, rec(3, "baja")]; },       // caso 23
  sin_evidencia: () => { const r = rec(2, "media"); delete r.evidencia; return [rec(1, "alta"), r, rec(3, "baja")]; },          // caso 34
};

/* ---------------- Métricas (metricas_resumen) ---------------- */
const pv = (n) => [{ pagina: "/home", pageviews: n }];
const BASE = {
  totalSesiones: 1000, totalUsuarios: 800, usuariosNuevos: 500, usuariosRecurrentes: 300,
  metricas_paginas: pv(4000), duracionSesionPromedio: 180, tasaRebote: 0.4,
};
// actual = período reciente, anterior = el período previo (se puede pisar cualquier valor)
const par = (actual, anterior = {}) => [
  { siteId: SITE, fechaCalculo: ahora, ...BASE, ...actual },
  { siteId: SITE, fechaCalculo: dias(30), ...BASE, ...anterior },
];

const ESCENARIOS_METRICAS = {
  sin_metricas: () => [],                                                                // caso 26
  un_periodo: () => [{ siteId: SITE, fechaCalculo: ahora, ...BASE }],                    // caso 27
  mejoran: () => par({ totalSesiones: 1200, totalUsuarios: 900, usuariosNuevos: 600, usuariosRecurrentes: 350,
                       metricas_paginas: pv(5000), duracionSesionPromedio: 200, tasaRebote: 0.30 }),       // caso 28
  empeoran: () => par({ totalSesiones: 800, totalUsuarios: 650, usuariosNuevos: 400, usuariosRecurrentes: 250,
                        metricas_paginas: pv(3000), duracionSesionPromedio: 150, tasaRebote: 0.55 }),      // caso 29
  combinacion: () => par({ totalSesiones: 1200, tasaRebote: 0.55 }),                     // caso 30
  anterior_cero: () => par({ usuariosNuevos: 500 }, { usuariosNuevos: 0 }),              // caso 31
  formato: () => [{ siteId: SITE, fechaCalculo: ahora, ...BASE, totalSesiones: 12345, duracionSesionPromedio: 125, tasaRebote: 0.475 }], // caso 32
};

/* ---------------- Carga ---------------- */
if (!ESCENARIOS_RECS[RECS]) throw new Error("RECS inválido. Opciones: " + Object.keys(ESCENARIOS_RECS).join(", "));
if (!ESCENARIOS_METRICAS[METRICAS]) throw new Error("METRICAS inválido. Opciones: " + Object.keys(ESCENARIOS_METRICAS).join(", "));

const filtro = { siteId: { $in: [SITE, ObjectId(SITE)] } };
db.recomendaciones.deleteMany(filtro);
db.metricas_resumen.deleteMany(filtro);

const recs = ESCENARIOS_RECS[RECS]();
const mets = ESCENARIOS_METRICAS[METRICAS]();
if (recs.length) db.recomendaciones.insertMany(recs);
if (mets.length) db.metricas_resumen.insertMany(mets);

print(`Listo -> recomendaciones: ${recs.length} (${RECS}) | metricas_resumen: ${mets.length} (${METRICAS})`);