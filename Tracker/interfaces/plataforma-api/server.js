import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import cors from "cors";
import jwt from "jsonwebtoken";

const app = express();
app.use(cors());
app.use(express.json());

const SECRETO = process.env.JWT_SECRET || "cambiar-esto-en-produccion";
const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017/PruebaBBDD";
await mongoose.connect(MONGO_URI);
console.log("Conectado a MongoDB");

// --- Modelo ---
const sitioSchema = new mongoose.Schema(
  {
    activo: { type: Boolean, default: true },
    fechaInicio: { type: Date, default: Date.now },
    instalado: { type: Boolean },   // false = debe pasar por el asistente de instalación; sin valor = cuenta anterior, no se le exige
    nombre: { type: String, default: "" },
    password: { type: String, required: true },
    url: { type: String, default: "" },
    usuarioAdmin: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { collection: "sitios", versionKey: false }
);
const Sitio = mongoose.model("Sitio", sitioSchema);

// --- Modelo recomendaciones (esquema flexible, solo lectura) ---
const Recomendacion = mongoose.model(
  "Recomendacion",
  new mongoose.Schema({}, { strict: false, collection: "recomendaciones" })
);

// --- MIDDLEWARE: va acá, antes de las rutas protegidas ---
function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    req.usuarioId = jwt.verify(token, SECRETO).id;
    next();
  } catch {
    res.status(401).json({ error: "No autorizado" });
  }
}

// ---------- Modelo metricas_resumen (esquema flexible, solo lectura) ----------
const MetricasResumen = mongoose.model(
  "MetricasResumen",
  new mongoose.Schema({}, { strict: false, collection: "metricas_resumen" })
);

// ---------- siteId (código de analítica, ej. "TEST_M1_05") del sitio logueado ----------
// Ojo: NO es el _id de la colección sitios. Se guarda como campo siteId en sitios.
async function siteIdDe(usuarioId) {
  const sitio = await Sitio.findById(usuarioId).select("siteId").lean();
  return sitio?.siteId || null;
}

// ---------- Recomendaciones de la última generación de un sitio ----------
async function ultimasRecomendaciones(siteId) {
  const ultima = await Recomendacion.findOne({ siteId })
    .sort({ fechaGeneracion: -1 })
    .select("fechaGeneracion")
    .lean();
  if (!ultima) return [];

  // Todas las que se generaron en esa misma corrida
  const docs = await Recomendacion.find({
    siteId,
    fechaGeneracion: ultima.fechaGeneracion,
  }).lean();

  const ORDEN = { alta: 0, media: 1, baja: 2 };
  const docs = await Recomendacion.find(filtro).sort({ posicion: 1 }).lean();
  // sort es estable: dentro de cada prioridad se conserva el orden por posición
  return docs.sort((a, b) => ORDEN[normalizarPrioridad(a.prioridad)] - ORDEN[normalizarPrioridad(b.prioridad)]);
}

// ---------- Formateo ----------
const N0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const N1 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 });

const fmtNumero = (v) => (v == null ? null : N0.format(v));
const fmtFraccion = (v) => (v == null ? null : `${N1.format(v * 100)}%`); // 0.25 -> "25%"
const fmtVariacion = (v) =>
  v == null ? null : `${v < 0 ? "−" : "+"}${N1.format(Math.abs(v) * 100)}%`; // -0.32 -> "−32%"
const fmtDuracion = (seg) => {
  if (seg == null) return null;
  const total = Math.round(seg);
  return `${Math.floor(total / 60)} min ${total % 60} s`;
};

// Solo para metricas_resumen.tasaRebote: acepta fracción (0.47) o porcentaje (47)
const aPorcentaje = (v) => (v == null ? null : Math.abs(v) <= 1 ? v * 100 : v);

// ---------- Indicadores generales (a partir de metricas_resumen) ----------
const paginasVistas = (m) =>
  (m.metricas_paginas || []).reduce((s, p) => s + (p.pageviews || 0), 0);

// mejorSube: true = si el valor sube es bueno (verde); false = si sube es malo (rojo)
const INDICADORES_DEF = [
  { nombre: "Total de visitas", get: (m) => m.totalSesiones, fmt: fmtNumero, mejorSube: true },
  { nombre: "Total de usuarios", get: (m) => m.totalUsuarios, fmt: fmtNumero, mejorSube: true },
  { nombre: "Usuarios nuevos", get: (m) => m.usuariosNuevos, fmt: fmtNumero, mejorSube: true },
  { nombre: "Usuarios recurrentes", get: (m) => m.usuariosRecurrentes, fmt: fmtNumero, mejorSube: true },
  { nombre: "Páginas vistas", get: paginasVistas, fmt: fmtNumero, mejorSube: true },
  { nombre: "Duración promedio de sesión", get: (m) => m.duracionSesionPromedio, fmt: fmtDuracion, mejorSube: true },
  { nombre: "Tasa de rebote", get: (m) => aPorcentaje(m.tasaRebote), fmt: (v) => (v == null ? null : `${N1.format(v)}%`), mejorSube: false },
];

function armarIndicadores(actual, anterior) {
  return INDICADORES_DEF.map((d) => {
    const act = d.get(actual);
    const ant = anterior ? d.get(anterior) : null;
    const base = { nombre: d.nombre, valor: d.fmt(act) ?? "—" };

    if (act == null || ant == null || ant === 0) {
      return { ...base, variacion: null, tendencia: null, bueno: true };
    }
    const cambio = ((act - ant) / Math.abs(ant)) * 100;
    return {
      ...base,
      variacion: `${N1.format(Math.abs(cambio))}%`,
      tendencia: cambio >= 0 ? "sube" : "baja",
      bueno: d.mejorSube ? cambio >= 0 : cambio <= 0,
    };
  });
}

// Campos internos que no se muestran al usuario
const OCULTAR = new Set(["cluster", "sentido", "nivelOptimo", "direccion"]);

// OPCIONAL: nombres lindos solo para los campos que quieras. Los demás se generan solos.
const ETIQUETAS = {
  pagina: "Página",
  pais: "País",
  secuencia: "Recorrido",
  formId: "Formulario",
  campo: "Campo con más abandonos",
  proporcion: "Proporción",
  tasaAbandono: "Tasa de abandono",
};

// OPCIONAL: casos donde un campo genérico significa algo específico en una recomendación
const OVERRIDES_POR_ID = {
  "CON-05": { valor: ["Tiempo promedio de decisión", fmtDuracion] }, // valor en segundos
};

// Los campos cuyo nombre empieza así se interpretan como fracción (0.25 -> "25%")
const ES_FRACCION = /^(proporcion|confianza|importancia|tasa)/i;

// "tasaAbandono" -> "Tasa abandono" | "is_mobile" -> "Is mobile"
const humanizar = (clave) => {
  const t = clave.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/_/g, " ").toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

function formatearValor(clave, v) {
  if (Array.isArray(v)) return v.join(clave === "secuencia" ? " → " : ", ");
  if (typeof v === "boolean") return v ? "Sí" : "No";
  if (typeof v === "number") {
    if (/^variacion/i.test(clave)) return fmtVariacion(v);
    if (ES_FRACCION.test(clave)) return fmtFraccion(v);
    return N1.format(v);
  }
  if (typeof v === "object") return null; // objetos anidados: no se muestran
  return String(v);
}

function datosDeEvidencia(evidencia, idCatalogo) {
  return Object.entries(evidencia || {})
    .filter(([k, v]) => !OCULTAR.has(k) && v != null && v !== "")
    .map(([k, v]) => {
      const [etiqueta, fmt] = OVERRIDES_POR_ID[idCatalogo]?.[k] || [];
      return [etiqueta || ETIQUETAS[k] || humanizar(k), fmt ? fmt(v) : formatearValor(k, v)];
    })
    .filter(([, texto]) => texto != null && texto !== "");
}

// --- Rutas públicas (sin auth) ---
app.post("/api/registro", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password || password.length < 8)
      return res.status(400).json({ error: "Datos inválidos" });

    const existe = await Sitio.findOne({ usuarioAdmin: email.toLowerCase().trim() });
    if (existe) return res.status(409).json({ error: "El correo ya está registrado" });

    const hash = await bcrypt.hash(password, 10);
    const sitio = await Sitio.create({ usuarioAdmin: email, password: hash, instalado: false });
    res.status(201).json({ ok: true, id: sitio._id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const sitio = await Sitio.findOne({ usuarioAdmin: (email || "").toLowerCase().trim() });
    if (!sitio) return res.status(401).json({ error: "Credenciales incorrectas" });

    const esHash = sitio.password.startsWith("$2");
    const ok = esHash ? await bcrypt.compare(password, sitio.password) : password === sitio.password;
    if (!ok) return res.status(401).json({ error: "Credenciales incorrectas" });
    if (!sitio.activo) return res.status(403).json({ error: "Sitio inactivo" });

    const token = jwt.sign({ id: sitio._id }, SECRETO, { expiresIn: "8h" });
    res.json({
      ok: true,
      token,
      usuario: { id: sitio._id, email: sitio.usuarioAdmin, nombre: sitio.nombre, url: sitio.url, instalado: sitio.instalado },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

/* ======================================================================
    AJUSTES  (agregado: cambiar contraseña y reiniciar instalación)
   ====================================================================== */

// Misma regla que el login: hash bcrypt, o texto plano si el documento es viejo
async function passwordCoincide(sitio, password) {
  if (typeof password !== "string") return false;
  return sitio.password.startsWith("$2")
    ? bcrypt.compare(password, sitio.password)
    : password === sitio.password;
}

// Busca el sitio por id; devuelve null si el id no es válido o no existe
async function buscarSitio(id) {
  if (!id || !mongoose.isValidObjectId(id)) return null;
  return Sitio.findById(id);
}

// --- Cambiar contraseña ---
app.post("/api/cambiar-password", async (req, res) => {
  try {
    const { id, actual, nueva } = req.body;
    if (!id || !actual || typeof nueva !== "string" || nueva.length < 8)
      return res.status(400).json({ error: "Datos inválidos" });
    if (nueva === actual)
      return res.status(400).json({ error: "La contraseña nueva debe ser distinta de la actual" });

    const sitio = await buscarSitio(id);
    if (!sitio) return res.status(404).json({ error: "Cuenta no encontrada" });
    if (!(await passwordCoincide(sitio, actual)))
      return res.status(401).json({ error: "La contraseña actual es incorrecta" });

    sitio.password = await bcrypt.hash(nueva, 10);
    await sitio.save();
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

// --- Reiniciar instalación: borra los datos recolectados del sitio ---
// Colecciones con datos del sitio (se comparan en minúscula; también todas las que empiezan con "analisis_").
// "sitios" NUNCA se toca: ahí está la cuenta.
const COLECCIONES_DATOS = new Set([
  "raw_batches", "sesiones", "eventos", "usuarios", "formularios",
  "metricas_resumen", "metricas_historial", "recomendaciones",
]);
// Campos donde cada colección guarda a qué sitio pertenece el dato
const CAMPOS_SITIO = ["siteId", "site_id", "sitioId"];

const esColeccionDeDatos = (nombre) => {
  const n = nombre.toLowerCase();
  return COLECCIONES_DATOS.has(n) || n.startsWith("analisis_");
};

// Filtro "este dato es de este sitio". El id puede estar como texto o como ObjectId según la colección.
function filtroDeSitio(sitio) {
  const ids = [String(sitio._id), sitio._id];
  return { $or: CAMPOS_SITIO.flatMap((campo) => ids.map((v) => ({ [campo]: v }))) };
}

app.post("/api/reiniciar-instalacion", async (req, res) => {
  try {
    const { id, password } = req.body;
    const sitio = await buscarSitio(id);
    if (!sitio) return res.status(404).json({ error: "Cuenta no encontrada" });
    if (!(await passwordCoincide(sitio, password)))
      return res.status(401).json({ error: "La contraseña es incorrecta" });

    const filtro = filtroDeSitio(sitio);

    const db = mongoose.connection.db;
    const borrados = {};
    for (const { name } of await db.listCollections().toArray()) {
      if (!esColeccionDeDatos(name)) continue;
      const r = await db.collection(name).deleteMany(filtro);
      borrados[name] = r.deletedCount;
    }
    sitio.instalado = false;   // vuelve a pasar por el asistente
    await sitio.save();
    console.log(`Instalación reiniciada para ${sitio.usuarioAdmin}:`, borrados);
    res.json({ ok: true, borrados });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

/* ======================================================================
   INSTALACIÓN  (agregado: asistente de 4 pasos)
   ====================================================================== */

// Acepta "mitienda.com" o "https://www.mitienda.com/inicio" y guarda solo el origen
// ("https://www.mitienda.com"), que es lo que después se compara con el origen de los pedidos.
function normalizarUrl(texto) {
  let t = String(texto || "").trim();
  if (!t) return null;
  if (!/^https?:\/\//i.test(t)) t = "https://" + t;
  try {
    const u = new URL(t);
    if (!u.hostname.includes(".") && u.hostname !== "localhost") return null;
    return u.origin;
  } catch {
    return null;
  }
}

app.post("/api/instalacion/datos", async (req, res) => {
  try {
    const { id, nombre, url } = req.body;
    const nombreLimpio = String(nombre || "").trim();
    if (!nombreLimpio || nombreLimpio.length > 80)
      return res.status(400).json({ error: "Ingresa el nombre del sitio (máximo 80 caracteres)" });
    const origen = normalizarUrl(url);
    if (!origen) return res.status(400).json({ error: "Ingresa una dirección válida, por ejemplo https://www.mitienda.com" });

    const sitio = await buscarSitio(id);
    if (!sitio) return res.status(404).json({ error: "Cuenta no encontrada" });

    sitio.nombre = nombreLimpio;
    sitio.url = origen;
    await sitio.save();
    res.json({ ok: true, nombre: sitio.nombre, url: sitio.url });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

// Paso 2: dirección pública del tracker, para armar el código que se pega en el sitio.
// Se configura con la variable TRACKER_URL (por ejemplo https://analytics.miempresa.com). Sin ella, el front muestra un marcador.
app.get("/api/instalacion/config", (req, res) => {
  res.json({ trackerUrl: (process.env.TRACKER_URL || "").replace(/\/+$/, "") || null });
});

// Cuántos datos llegaron del sitio (solo mira las colecciones donde el tracker escribe)
const COLECCIONES_ENTRADA = ["raw_batches", "sesiones", "eventos"];
async function contarDatosRecibidos(sitio) {
  const db = mongoose.connection.db;
  const existentes = new Set((await db.listCollections().toArray()).map((c) => c.name));
  const filtro = filtroDeSitio(sitio);
  let total = 0;
  for (const nombre of COLECCIONES_ENTRADA) {
    if (existentes.has(nombre)) total += await db.collection(nombre).countDocuments(filtro);
  }
  return total;
}

// Paso 4: ¿ya llegaron datos?
app.post("/api/instalacion/verificar", async (req, res) => {
  try {
    const sitio = await buscarSitio(req.body.id);
    if (!sitio) return res.status(404).json({ error: "Cuenta no encontrada" });
    const recibidos = await contarDatosRecibidos(sitio);
    res.json({ ok: true, conectado: recibidos > 0, recibidos });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

// Paso 4: Finalizar. Solo marca la instalación como lista si de verdad llegaron datos.
app.post("/api/instalacion/finalizar", async (req, res) => {
  try {
    const sitio = await buscarSitio(req.body.id);
    if (!sitio) return res.status(404).json({ error: "Cuenta no encontrada" });
    if ((await contarDatosRecibidos(sitio)) === 0)
      return res.status(409).json({ error: "Todavía no recibimos datos de tu sitio" });
    sitio.instalado = true;
    await sitio.save();
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

// --- Rutas protegidas (con auth) ---
app.get("/api/mis-documentos", auth, async (req, res) => {
  // req.usuarioId viene del token, no se puede falsificar desde el navegador
  const sitio = await Sitio.findById(req.usuarioId).select("-password");
  res.json(sitio);
  // Acá después consultás tus otras colecciones filtrando por req.usuarioId
});

// ---------- RUTA /api/recomendaciones (reemplaza la anterior) ----------
const normalizarPrioridad = (p) => {
  const v = String(p || "").toLowerCase();
  return ["alta", "media", "baja"].includes(v) ? v : "media";
};

// ---------- RUTA /api/recomendaciones (Básica) ----------
// Reemplaza a la anterior.
app.get("/api/recomendaciones", auth, async (req, res) => {
  try {
    const siteId = await siteIdDe(req.usuarioId);
    if (!siteId) return res.json([]);

    const docs = await ultimasRecomendaciones(siteId);
    res.json(
      docs
        .map((d) => ({
          id: String(d._id),
          // Si no existe la versión "mejorada", usa el texto y la acción originales
          titulo: d.mejorada?.texto || d.texto,
          queHacer: d.mejorada?.accion || d.accion || "",
          prioridad: normalizarPrioridad(d.prioridad),
        }))
        .filter((r) => r.titulo)
    );
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

// ---------- RUTA /api/avanzada ----------
app.get("/api/avanzada", auth, async (req, res) => {
  try {
    const siteId = await siteIdDe(req.usuarioId);
    if (!siteId) return res.json({ indicadores: [], detalle: [] });

    // Los 2 documentos más recientes de metricas_resumen
    const [actual, anterior] = await MetricasResumen.find({ siteId })
      .sort({ fechaCalculo: -1 })
      .limit(2)
      .lean();
    const indicadores = actual ? armarIndicadores(actual, anterior) : [];

    // Recomendaciones de la última generación, con su evidencia
    const recs = await ultimasRecomendaciones(siteId);
    const detalle = recs
      .map((d) => ({
        id: String(d._id),
        prioridad: normalizarPrioridad(d.prioridad),
        // En la tabla se usa el texto corto original (no la versión "mejorada", que es un párrafo)
        titulo: d.texto || d.mejorada?.texto,
        datos: datosDeEvidencia(d.evidencia, d.id),
      }))
      .filter((r) => r.titulo);

    res.json({ indicadores, detalle });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

app.listen(3001, () => console.log("Servidor en http://localhost:3001"));
