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

app.get("/api/recomendaciones", auth, async (req, res) => {
  try {
    const siteId = String(req.usuarioId);

    // 1) La recomendación más reciente de este sitio
    const ultima = await Recomendacion.findOne({ siteId })
      .sort({ fechaGeneracion: -1 })
      .lean();
    if (!ultima) return res.json([]);

    // 2) Todas las del mismo período que esa última
    const filtro = { siteId };
    if (ultima.periodo?.desde && ultima.periodo?.hasta) {
      filtro["periodo.desde"] = ultima.periodo.desde;
      filtro["periodo.hasta"] = ultima.periodo.hasta;
    } else {
      filtro.fechaGeneracion = ultima.fechaGeneracion;
    }

    const docs = await Recomendacion.find(filtro)
      .sort({ posicion: 1, severidad: -1 })
      .lean();

    // 3) Formato que espera el Front
    const normalizar = (p) => {
      const v = String(p || "").toLowerCase();
      return ["alta", "media", "baja"].includes(v) ? v : "media";
    };

    res.json(
      docs
        .filter((d) => d.mejorada?.texto)
        .map((d) => ({
          id: String(d._id),
          titulo: d.mejorada.texto,
          queHacer: d.mejorada.accion || "",
          prioridad: normalizar(d.prioridad),
        }))
    );
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

app.listen(3001, () => console.log("Servidor en http://localhost:3001"));