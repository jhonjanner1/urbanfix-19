const express = require("express");
const router = express.Router();
const db = require("../config/database");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,      // ej: smtp.gmail.com, smtp.office365.com, smtp.sena.edu.co, etc.
  port: process.env.SMTP_PORT,      // ej: 465 (SSL) o 587 (TLS)
  secure: process.env.SMTP_SECURE === "true", // true para 465, false para otros puertos
  auth: {
    user: process.env.EMAIL_USER,   // tu correo
    pass: process.env.EMAIL_PASS,   // tu contraseña o "app password"
  },
});

// ========================
// GET /auth/users
// ========================
router.get("/users", (req, res) => {
  const sql = `
    SELECT u.id, u.nombre, u.apellido, u.correo, u.id_rol, u.creado_en,
           j.nombre AS nombre_jac, j.localidad, j.direccion, j.telefono AS telefono_jac, j.correo AS correo_jac
    FROM usuarios u
    LEFT JOIN juntas_accion_comunal j ON u.id = j.id_usuario
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: "Error obteniendo usuarios" });
    res.json(results);
  });
});

// ========================
// POST /auth/register
// ========================
router.post("/register", (req, res) => {
  const {
    nombre,
    apellido,
    correo,
    documento,
    contrasena,
    id_rol,
    localidad,
    direccion,
    telefono,
    correo_jac,
    nombre_jac
  } = req.body;

  if (!nombre || !correo || !contrasena || !id_rol) {
    return res.status(400).json({ error: "Faltan datos obligatorios" });
  }

  // Verificar si ya existe el correo
  db.query("SELECT * FROM usuarios WHERE correo = ?", [correo], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length > 0) return res.status(400).json({ error: "Correo ya registrado" });

    // Hashear contraseña
    bcrypt.hash(contrasena, 10, (errHash, hashedPassword) => {
      if (errHash) return res.status(500).json({ error: "Error procesando contraseña" });

      const sqlUsuario = `
        INSERT INTO usuarios (nombre, apellido, correo, contrasena, documento, id_rol)
        VALUES (?, ?, ?, ?, ?, ?)
      `;
      const userValues = [nombre, apellido || null, correo, hashedPassword, documento || null, id_rol];

      db.query(sqlUsuario, userValues, (errUser, resultUser) => {
        if (errUser) return res.status(500).json({ error: errUser.message });

        const userId = resultUser.insertId;

        // Función para enviar correo de confirmación
        const sendConfirmationEmail = () => {
          const mailOptions = {
            from: `"Urban Fix" <${process.env.EMAIL_USER}>`,
            to: correo,
            subject: "Registro exitoso en Urban Fix",
            html: `<h3>Hola ${nombre},</h3>
                   <p>Te has registrado correctamente en Urban Fix. ¡Bienvenido/a!</p>`
          };
          transporter.sendMail(mailOptions, (errMail, info) => {
            if (errMail) console.error("Error enviando correo:", errMail);
            else console.log("Correo enviado:", info.response);
          });
        };

        // Si el rol es JAC (3), insertar info adicional
        if (id_rol === 3) {
          const sqlJac = `
            INSERT INTO juntas_accion_comunal (id_usuario, nombre, localidad, direccion, telefono, correo)
            VALUES (?, ?, ?, ?, ?, ?)
          `;
          const jacValues = [
            userId,
            nombre_jac || "Nombre JAC no definido",
            localidad,
            direccion,
            telefono,
            correo_jac
          ];

          db.query(sqlJac, jacValues, (errJac) => {
            if (errJac) return res.status(500).json({ error: errJac.message });

            sendConfirmationEmail(); // Enviar correo
            return res.json({
              id: userId,
              nombre,
              correo,
              id_rol,
              mensaje: "JAC registrada exitosamente y correo de confirmación enviado",
            });
          });
        } else {
          sendConfirmationEmail(); // Enviar correo
          return res.json({
            id: userId,
            nombre,
            correo,
            id_rol,
            mensaje: "Usuario registrado exitosamente y correo de confirmación enviado",
          });
        }
      });
    });
  });
});
router.post("/change-password", async (req, res) => {
  const { correo, newPassword } = req.body;

  if (!correo || !newPassword) {
    return res.status(400).json({ error: "Correo y nueva contraseña son requeridos" });
  }

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    db.query(
      "UPDATE usuarios SET contrasena = ? WHERE correo = ?",
      [hashedPassword, correo],
      (err, result) => {
        if (err) return res.status(500).json({ error: "Error actualizando la contraseña" });
        if (result.affectedRows === 0) return res.status(404).json({ error: "Usuario no encontrado" });
        res.status(200).json({ message: "Contraseña cambiada correctamente" });
      }
    );
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// ========================
// GET /auth/jac-info/:id
// ========================
router.get("/jac-info/:id", (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT localidad, direccion, telefono, correo as correo_jac, nombre as nombre_jac
    FROM juntas_accion_comunal
    WHERE id_usuario = ?
  `;

  db.query(sql, [id], (err, results) => {
    if (err) return res.status(500).json({ error: "Error obteniendo información JAC" });
    if (results.length === 0) return res.status(404).json({ error: "Información JAC no encontrada" });
    res.json(results[0]);
  });
});

// ========================
// POST /auth/login
// ========================
router.post("/login", (req, res) => {
  const { correo, contrasena } = req.body;

  if (!correo || !contrasena) return res.status(400).json({ error: "Correo y contraseña son obligatorios" });

  db.query("SELECT * FROM usuarios WHERE correo = ?", [correo], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(400).json({ error: "Usuario no encontrado" });

    const user = results[0];

    // Verificar bloqueo
    if (user.bloqueo_hasta && new Date(user.bloqueo_hasta) > new Date()) {
      return res.status(403).json({ error: `Cuenta bloqueada hasta ${user.bloqueo_hasta}` });
    }

    // Comparar contraseña
    bcrypt.compare(contrasena, user.contrasena, (errCompare, isMatch) => {
      if (errCompare) return res.status(500).json({ error: "Error en la autenticación" });

      if (!isMatch) {
        const intentos = (user.intentos_fallidos || 0) + 1;

        if (intentos >= 3) {
          db.query(
            "UPDATE usuarios SET intentos_fallidos = 0, bloqueo_hasta = NOW() + INTERVAL 5 MINUTE WHERE id = ?",
            [user.id]
          );
          return res.status(403).json({ error: "Demasiados intentos fallidos. Intenta de nuevo en 5 minutos." });
        } else {
          db.query("UPDATE usuarios SET intentos_fallidos = ? WHERE id = ?", [intentos, user.id]);
          return res.status(400).json({ error: "Contraseña incorrecta" });
        }
      }

      // Resetear intentos
      db.query("UPDATE usuarios SET intentos_fallidos = 0, bloqueo_hasta = NULL WHERE id = ?", [user.id]);

      if (user.id_rol === 3) {
        db.query(
          "SELECT localidad, direccion, telefono, nombre, correo FROM juntas_accion_comunal WHERE id_usuario = ?",
          [user.id],
          (errJac, jacResults) => {
            const jacInfo = jacResults?.[0] || {};
            return res.json({ ...user, ...jacInfo, contrasena: undefined });
          }
        );
      } else {
        const { contrasena, ...userData } = user;
        res.json(userData);
      }
    });
  });
});

module.exports = router;
