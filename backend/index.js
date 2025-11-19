import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

import authRoutes from "./routes/auth.js";
import updateProfileRoutes from "./routes/update-profile.js";
import userRoutes from "./routes/users.js";
import reportesRoutes from "./routes/reportes.js";
import changePasswordRoutes from "./routes/change-password.js";
import notificacionesRouter from './routes/notificaciones.js';



dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
}));
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// 🔹 Rutas
app.use("/auth", authRoutes);
app.use("/auth/update-profile", updateProfileRoutes);
app.use("/users", userRoutes);
app.use("/reportes", reportesRoutes);
app.use('/notificaciones', notificacionesRouter)
app.use("/auth/change-password", changePasswordRoutes);
// 🔹 Nodemailer
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// 🔹 Registro: enviar correo de bienvenida
app.post("/auth/register", async (req, res) => {
  const { nombre, apellido, correo } = req.body;
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: correo,
      subject: "Bienvenido a UrbanFix",
      text: `Hola ${nombre} ${apellido},\n\nGracias por registrarte en UrbanFix. ¡Te damos la bienvenida!\n\nSaludos,\nEl equipo de UrbanFix`,
    });
    res.status(200).json({ message: "Registro exitoso, correo enviado!" });
  } catch (error) {
    console.error("❌ Error al enviar el correo", error);
    res.status(500).json({ message: "Error al enviar el correo." });
  }
});

// 🔹 Recuperación de contraseña
const recoveryCodes = new Map();

app.post("/auth/forgot-password", async (req, res) => {
  const { correo } = req.body;
  if (!correo) return res.status(400).json({ error: "El correo es requerido" });

  try {
    const code = Math.floor(100000 + Math.random() * 900000);
    const expiresAt = Date.now() + 2 * 60 * 1000;

    recoveryCodes.set(correo, { code, expiresAt });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: correo,
      subject: "Código de recuperación UrbanFix",
      text: `Tu código para recuperar la contraseña es: ${code}\n\nEste código expira en 2 minutos.`,
    });

    res.status(200).json({ message: "Correo enviado con código de recuperación" });
  } catch (error) {
    console.error("❌ Error al enviar correo de recuperación:", error);
    res.status(500).json({ error: "Error enviando correo de recuperación" });
  }
});

app.post("/auth/verify-code", (req, res) => {
  const { correo, code } = req.body;
  const stored = recoveryCodes.get(correo);

  if (!stored) return res.status(400).json({ error: "No se ha solicitado recuperación" });
  if (Date.now() > stored.expiresAt) {
    recoveryCodes.delete(correo);
    return res.status(400).json({ error: "El código expiró" });
  }
  if (Number(code) !== stored.code) return res.status(400).json({ error: "Código incorrecto" });

  recoveryCodes.delete(correo);
  res.status(200).json({ message: "Código verificado" });
});

// Ping
app.get("/", (req, res) => res.send("🌎 API UrbanFix funcionando!"));

// Levantar servidor
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`));
