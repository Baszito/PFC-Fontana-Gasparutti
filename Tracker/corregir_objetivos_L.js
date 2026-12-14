/**
 * corregir_objetivos.js
 *
 * Agrega eventos objetivo a raw_batches a partir de las URL visitadas,
 * para sitios donde no se configuraron los atributos data-goal.
 *
 * Uso:
 *   node corregir_objetivos.js            -> simulación: muestra qué agregaría, no escribe nada
 *   node corregir_objetivos.js --aplicar  -> escribe los eventos en la base
 *
 * Variables de entorno (opcionales):
 *   MONGO_URI  (por defecto mongodb://localhost:27017)
 *   MONGO_DB   (por defecto PruebaBBDD)
 *
 * Correrlo ANTES del reparto: solo toma lotes con procesado = false.
 * Hacer un mongodump antes de usar --aplicar.
 */

const { MongoClient } = require("mongodb");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017";
const MONGO_DB = process.env.MONGO_DB || "PruebaBBDD";
const APLICAR = process.argv.includes("--aplicar");

// ---------------------------------------------------------------------------
// 1. Reglas por sitio: qué URL o elemento equivale a qué evento objetivo.
//    clave(): identifica el objetivo para no duplicarlo dentro de una sesión.
// ---------------------------------------------------------------------------
const REGLAS_POR_SITIO = {
  TU_ID: [
    {
      subtipo: "compra",
      // Página de confirmación de Mercado Pago: /public/order/success/{orden}
      detectar: (ev) => {
        const m = (ev.data.url || "").match(/\/public\/order\/success\/(\d+)/);
        return m ? m[1] : null; // devuelve el número de orden
      },
      clave: (orden) => `compra|${orden}`, // una compra por orden
    },
    {
      subtipo: "agregar_carrito",
      // Páginas de checkout del sitio o clicks en el formulario del comprador
      detectar: (ev) => {
        const url = ev.data.url || "";
        const elemento = ev.data.element || "";
        if (/\/(public-)?purchases\/(programs|events)\/\d+/.test(url)) return "url";
        if (elemento.startsWith("checkout-")) return "elemento";
        return null;
      },
      clave: () => "agregar_carrito", // uno por sesión
    },
  ],
};

// ---------------------------------------------------------------------------
// 2. Formato del evento objetivo. ÚNICO lugar a ajustar si el tracker
//    usa otros nombres de campo (el preprocesamiento descarta campos extra).
// ---------------------------------------------------------------------------
function crearEventoObjetivo(subtipo, eventoOrigen) {
  return {
    tipo_evento: "objetivo",
    timestamp: eventoOrigen.timestamp,
    sub_tipo: subtipo, // el reparto lo lee de acá
    data: { url: eventoOrigen.data.url || "" },
  };
}

// ---------------------------------------------------------------------------
// 3. Lógica: recorre los lotes de cada sesión en orden y decide qué agregar.
//    No toca la base; devuelve { idLote: [eventos nuevos] }.
// ---------------------------------------------------------------------------
function inferirObjetivos(lotes, reglas) {
  // Agrupar lotes por sesión
  const sesiones = new Map();
  for (const lote of lotes) {
    if (!sesiones.has(lote.sessionId)) sesiones.set(lote.sessionId, []);
    sesiones.get(lote.sessionId).push(lote);
  }

  const agregados = new Map(); // idLote (string) -> eventos nuevos

  for (const lotesSesion of sesiones.values()) {
    lotesSesion.sort((a, b) => a.tiempo_envio - b.tiempo_envio);

    // Objetivos que la sesión ya tiene (si el script ya corrió, no se repiten)
    const yaPresentes = new Set();
    for (const lote of lotesSesion) {
      for (const ev of lote.eventos || []) {
        if (ev.tipo_evento === "objetivo") {
          yaPresentes.add(`${ev.sub_tipo}|${ev.timestamp}`);
        }
      }
    }

    const clavesUsadas = new Set();
    for (const lote of lotesSesion) {
      const eventos = [...(lote.eventos || [])].sort((a, b) => a.timestamp - b.timestamp);
      for (const ev of eventos) {
        if (ev.tipo_evento === "objetivo" || !ev.data) continue;
        for (const regla of reglas) {
          const hallazgo = regla.detectar(ev);
          if (!hallazgo) continue;
          const clave = regla.clave(hallazgo);
          if (clavesUsadas.has(clave)) continue;
          clavesUsadas.add(clave);
          if (yaPresentes.has(`${regla.subtipo}|${ev.timestamp}`)) continue;

          const id = String(lote._id);
          if (!agregados.has(id)) agregados.set(id, []);
          agregados.get(id).push(crearEventoObjetivo(regla.subtipo, ev));
        }
      }
    }
  }
  return agregados;
}

// ---------------------------------------------------------------------------
// 4. Orquestación: lee de Mongo, muestra el resumen y, con --aplicar, escribe.
// ---------------------------------------------------------------------------
async function main() {
  const cliente = new MongoClient(MONGO_URI);
  try {
    await cliente.connect();
    const rawBatches = cliente.db(MONGO_DB).collection("raw_batches");
    console.log("URI:", MONGO_URI, "| DB:", MONGO_DB);
    console.log("Total en raw_batches:", await rawBatches.countDocuments({}));
    console.log("Con TU_ID:", await rawBatches.countDocuments({ siteId: "TU_ID" }));
    console.log("Con TU_ID sin procesar:", await rawBatches.countDocuments({ siteId: "TU_ID", procesado: false }));
    for (const [siteId, reglas] of Object.entries(REGLAS_POR_SITIO)) {
      const lotes = await rawBatches
        .find({ siteId, procesado: false }, { projection: { sessionId: 1, tiempo_envio: 1, eventos: 1 } })
        .toArray();

      const agregados = inferirObjetivos(lotes, reglas);

      // Resumen
      const conteo = {};
      const sesionesPorSubtipo = {};
      const idsPorLote = new Map(lotes.map((l) => [String(l._id), l]));
      for (const [id, eventos] of agregados) {
        for (const ev of eventos) {
          conteo[ev.sub_tipo] = (conteo[ev.sub_tipo] || 0) + 1;
          (sesionesPorSubtipo[ev.sub_tipo] ||= new Set()).add(idsPorLote.get(id).sessionId);
        }
      }
      console.log(`\nSitio ${siteId}: ${lotes.length} lotes sin procesar`);
      for (const subtipo of Object.keys(conteo)) {
        console.log(`  ${subtipo}: ${conteo[subtipo]} eventos en ${sesionesPorSubtipo[subtipo].size} sesiones`);
      }
      if (agregados.size === 0) console.log("  Nada para agregar.");

      if (!APLICAR || agregados.size === 0) continue;

      // Escritura: se agregan al lote original, manteniendo el orden por timestamp
      const operaciones = [];
      for (const [id, eventos] of agregados) {
        operaciones.push({
          updateOne: {
            filter: { _id: idsPorLote.get(id)._id, procesado: false },
            update: { $push: { eventos: { $each: eventos, $sort: { timestamp: 1 } } } },
          },
        });
      }
      const resultado = await rawBatches.bulkWrite(operaciones, { ordered: false });
      console.log(`  Lotes modificados: ${resultado.modifiedCount}`);
    }

    if (!APLICAR) console.log("\nSimulación: no se escribió nada. Usar --aplicar para guardar.");
  } finally {
    await cliente.close();
  }
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
