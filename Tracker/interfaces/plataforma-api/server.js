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

// ---------- Helper: recomendaciones del último período de un sitio ----------
async function ultimasRecomendaciones(siteId) {
  const ultima = await Recomendacion.findOne({ siteId })
    .sort({ fechaGeneracion: -1 })
    .lean();
  if (!ultima) return [];

  const filtro = { siteId };
  if (ultima.periodo?.desde && ultima.periodo?.hasta) {
    filtro["periodo.desde"] = ultima.periodo.desde;
    filtro["periodo.hasta"] = ultima.periodo.hasta;
  } else {
    filtro.fechaGeneracion = ultima.fechaGeneracion;
  }

  return Recomendacion.find(filtro).sort({ posicion: 1, severidad: -1 }).lean();
}

// ---------- Formateo ----------
const N0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const N1 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 });

// Acepta tanto fracciones (0.47) como porcentajes (47) y devuelve siempre 0-100
const aPorcentaje = (v) => (v == null ? null : Math.abs(v) <= 1 ? v * 100 : v);
const fmtPorcentaje = (v) => (v == null ? null : `${N1.format(aPorcentaje(v))}%`);
const fmtVariacionEvidencia = (v) => {
  if (v == null) return null;
  const p = aPorcentaje(v);
  return `${p < 0 ? "−" : "+"}${N1.format(Math.abs(p))}%`;
};
const fmtNumero = (v) => (v == null ? null : N0.format(v));
const fmtDuracion = (seg) => {
  if (seg == null) return null;
  const total = Math.round(seg);
  return `${Math.floor(total / 60)} min ${total % 60} s`;
};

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
  { nombre: "Tasa de rebote", get: (m) => aPorcentaje(m.tasaRebote), fmt: (v) => fmtPorcentaje(v), mejorSube: false },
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

// ---------- Datos "extra" de cada recomendación (campo evidencia) ----------
function datosDeEvidencia(e = {}) {
  const filas = [];
  const add = (etiqueta, valor) => {
    if (valor !== undefined && valor !== null && valor !== "") filas.push([etiqueta, valor]);
  };
  add("Página", e.pagina);
  add("País", e.pais);
  add("Valor", fmtNumero(e.valor));
  add("Período actual", fmtNumero(e.actual));
  add("Período anterior", fmtNumero(e.anterior));
  add("Variación", fmtVariacionEvidencia(e.variacion));
  add("Proporción", fmtPorcentaje(e.proporcion));
  return filas;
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
    const sitio = await Sitio.create({ usuarioAdmin: email, password: hash });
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
      usuario: { id: sitio._id, email: sitio.usuarioAdmin, nombre: sitio.nombre },
    });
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

app.get("/api/recomendaciones", auth, async (req, res) => {
  try {
    const docs = await ultimasRecomendaciones(String(req.usuarioId));
    res.json(
      docs
        .filter((d) => d.mejorada?.texto)
        .map((d) => ({
          id: String(d._id),
          titulo: d.mejorada.texto,
          queHacer: d.mejorada.accion || "",
          prioridad: normalizarPrioridad(d.prioridad),
        }))
    );
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

// ---------- RUTA NUEVA /api/avanzada ----------
app.get("/api/avanzada", auth, async (req, res) => {
  try {
    const siteId = String(req.usuarioId);

    // Los 2 documentos más recientes de metricas_resumen
    const [actual, anterior] = await MetricasResumen.find({ siteId })
      .sort({ fechaCalculo: -1 })
      .limit(2)
      .lean();

    const indicadores = actual ? armarIndicadores(actual, anterior) : [];

    // Recomendaciones del último período, con su evidencia
    const recs = await ultimasRecomendaciones(siteId);
    const detalle = recs
      .filter((d) => d.mejorada?.texto)
      .map((d) => ({
        id: String(d._id),
        prioridad: normalizarPrioridad(d.prioridad),
        titulo: d.mejorada.texto,
        datos: datosDeEvidencia(d.evidencia),
      }));

    res.json({ indicadores, detalle });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

app.listen(3001, () => console.log("Servidor en http://localhost:3001"));