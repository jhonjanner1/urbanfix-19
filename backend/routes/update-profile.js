const express = require("express");
const router = express.Router();
const db = require("../config/database");
const bcrypt = require("bcryptjs");

/**
 * 🧩 Ruta: POST /auth/update-profile
 * Descripción: Actualiza los datos del perfil del usuario.
 */
router.post("/", async (req, res) => {
  const {
    id,
    nombre,
    apellido,
    documento,
    correo,
    telefono,
    contrasena,
    avatar
  } = req.body;

  // ⚠️ Validación básica
  if (!id) {
    return res.status(400).json({ success: false, error: "Falta el ID del usuario" });
  }

  if (!nombre || !apellido || !documento || !correo) {
    return res.status(400).json({
      success: false,
      error: "Los campos nombre, apellido, documento y correo son obligatorios"
    });
  }

  try {
    let passwordHash = null;

    // 🔒 Si hay contraseña nueva, encriptarla
    if (contrasena && contrasena.trim().length > 0) {
      const salt = await bcrypt.genSalt(10);
      passwordHash = await bcrypt.hash(contrasena, salt);
    }

    // 🧱 Construcción dinámica de la consulta SQL
    let query = `
      UPDATE usuarios
      SET nombre = ?, apellido = ?, documento = ?, correo = ?, telefono = ?
    `;
    const params = [nombre, apellido, documento, correo, telefono];

    if (passwordHash) {
      query += ", contrasena = ?";
      params.push(passwordHash);
    }

    if (avatar) {
      query += ", avatar = ?";
      params.push(avatar);
    }

    query += " WHERE id = ?";
    params.push(id);

    // ⚙️ Ejecución de la consulta
    db.query(query, params, (err, result) => {
      if (err) {
        console.error("❌ Error al actualizar perfil:", err);
        return res.status(500).json({
          success: false,
          error: "Error al actualizar el perfil en la base de datos"
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          error: "Usuario no encontrado"
        });
      }

      res.json({
        success: true,
        message: "Perfil actualizado correctamente"
      });
    });
  } catch (err) {
    console.error("❌ Error interno:", err);
    res.status(500).json({
      success: false,
      error: "Error interno del servidor"
    });
  }
});

module.exports = router;
