import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());

// --- Conexión ---
const MONGO_URI = process.env.MONGO_URI || "mongodb://host.docker.internal:27017/PruebaBBDD";
await mongoose.connect(MONGO_URI);
console.log("Conectado a MongoDB");

// --- Modelo (colección "sitios") ---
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

// --- Registro ---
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

// --- Login ---
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const sitio = await Sitio.findOne({ usuarioAdmin: (email || "").toLowerCase().trim() });
    if (!sitio) return res.status(401).json({ error: "Credenciales incorrectas" });

    // Acepta hash bcrypt; si el documento viejo tiene la clave en texto plano, también la compara
    const esHash = sitio.password.startsWith("$2");
    const ok = esHash ? await bcrypt.compare(password, sitio.password) : password === sitio.password;
    if (!ok) return res.status(401).json({ error: "Credenciales incorrectas" });

    if (!sitio.activo) return res.status(403).json({ error: "Sitio inactivo" });

    res.json({ ok: true, usuario: { id: sitio._id, email: sitio.usuarioAdmin, nombre: sitio.nombre } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
});

// --- Servir el Front compilado (producción) ---
// app.use(express.static(path.join(__dirname, "../dist")));
// app.get("*", (_, res) => res.sendFile(path.join(__dirname, "../dist/index.html")));

app.listen(3001, () => console.log("Servidor en http://localhost:3001"));