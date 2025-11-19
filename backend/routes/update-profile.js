const express = require("express");
const router = express.Router();
const db = require("../config/database");
const bcrypt = require("bcryptjs");

// 🔧 CONFIGURACIÓN PARA MANEJAR IMÁGENES GRANDES
router.use(express.json({ limit: '10mb' })); // Aumentar límite de JSON
router.use(express.urlencoded({ extended: true, limit: '10mb' }));

/**
 * 🧩 Ruta: POST /auth/update-profile
 * Descripción: Actualiza los datos del perfil del usuario (actualizado para actualizaciones parciales)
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

  console.log("📝 Iniciando actualización de perfil para usuario:", id);
  console.log("📊 Campos recibidos:", { 
    nombre: nombre ? `${nombre.substring(0, 20)}...` : 'undefined',
    apellido: apellido ? `${apellido.substring(0, 20)}...` : 'undefined',
    documento: documento ? `${documento.substring(0, 10)}...` : 'undefined',
    correo: correo ? `${correo.substring(0, 15)}...` : 'undefined',
    telefono: telefono || 'undefined',
    contrasena: contrasena ? '***' : 'undefined',
    avatar: avatar ? `base64(${avatar.length} chars)` : 'undefined'
  });

  // ⚠️ Validación básica - solo ID es obligatorio
  if (!id) {
    return res.status(400).json({ 
      success: false, 
      error: "Falta el ID del usuario" 
    });
  }

  // Validar que el avatar no sea demasiado grande
  if (avatar && avatar.length > 500000) { // ~500KB
    return res.status(400).json({
      success: false,
      error: "La imagen es demasiado grande. Máximo 500KB permitido."
    });
  }

  try {
    // 🔍 PRIMERO: Obtener los datos actuales del usuario
    const getCurrentUser = () => {
      return new Promise((resolve, reject) => {
        db.query(
          "SELECT nombre, apellido, documento, correo, telefono, avatar FROM usuarios WHERE id = ?", 
          [id], 
          (err, results) => {
            if (err) {
              console.error("❌ Error al obtener usuario:", err);
              reject(err);
            } else if (results.length === 0) {
              console.error("❌ Usuario no encontrado:", id);
              reject(new Error("Usuario no encontrado"));
            } else {
              console.log("✅ Usuario encontrado:", results[0]);
              resolve(results[0]);
            }
          }
        );
      });
    };

    // Obtener datos actuales
    const currentUser = await getCurrentUser();

    // 🔄 COMBINAR: Usar los valores nuevos O mantener los actuales si no se enviaron o están vacíos
    const updatedData = {
      nombre: (nombre !== undefined && nombre !== null && nombre.trim() !== "") ? nombre.trim() : currentUser.nombre,
      apellido: (apellido !== undefined && apellido !== null && apellido.trim() !== "") ? apellido.trim() : currentUser.apellido,
      documento: (documento !== undefined && documento !== null && documento.trim() !== "") ? documento.trim() : currentUser.documento,
      correo: (correo !== undefined && correo !== null && correo.trim() !== "") ? correo.trim() : currentUser.correo,
      telefono: (telefono !== undefined && telefono !== null && telefono.trim() !== "") ? telefono.trim() : currentUser.telefono,
      avatar: (avatar !== undefined && avatar !== null && avatar.trim() !== "") ? avatar.trim() : currentUser.avatar
    };

    console.log("🔄 Datos combinados:", updatedData);

    // ⚠️ Validar que los campos obligatorios no queden vacíos después de la combinación
    if (!updatedData.nombre || updatedData.nombre.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "El campo nombre es obligatorio"
      });
    }

    if (!updatedData.apellido || updatedData.apellido.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "El campo apellido es obligatorio"
      });
    }

    if (!updatedData.documento || updatedData.documento.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "El campo documento es obligatorio"
      });
    }

    if (!updatedData.correo || updatedData.correo.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "El campo correo es obligatorio"
      });
    }

    // Validar formato de email
    if (updatedData.correo) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(updatedData.correo)) {
        return res.status(400).json({
          success: false,
          error: "El formato del correo electrónico no es válido"
        });
      }
    }

    let passwordHash = null;

    // 🔒 Si hay contraseña nueva, encriptarla
    if (contrasena && contrasena.trim().length > 0) {
      if (contrasena.length < 6) {
        return res.status(400).json({
          success: false,
          error: "La contraseña debe tener al menos 6 caracteres"
        });
      }
      const salt = await bcrypt.genSalt(10);
      passwordHash = await bcrypt.hash(contrasena, salt);
      console.log("🔐 Contraseña actualizada");
    }

    // 🧱 Construcción dinámica de la consulta SQL
    let query = `
      UPDATE usuarios 
      SET nombre = ?, apellido = ?, documento = ?, correo = ?, telefono = ?, avatar = ?
    `;
    let params = [
      updatedData.nombre,
      updatedData.apellido, 
      updatedData.documento,
      updatedData.correo,
      updatedData.telefono,
      updatedData.avatar
    ];

    // Agregar contraseña si se está actualizando
    if (passwordHash) {
      query += ", contrasena = ?";
      params.push(passwordHash);
    }

    query += " WHERE id = ?";
    params.push(id);

    console.log("🔧 Ejecutando query:", query);
    console.log("📋 Parámetros:", params.map(p => 
      typeof p === 'string' && p.length > 50 ? p.substring(0, 50) + '...' : p
    ));

    // ⚙️ Ejecución de la consulta
    db.query(query, params, (err, result) => {
      if (err) {
        console.error("❌ Error al actualizar perfil:", err);
        
        // Manejar error de duplicado de email
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({
            success: false,
            error: "El correo electrónico ya está en uso por otro usuario"
          });
        }
        
        return res.status(500).json({
          success: false,
          error: "Error al actualizar el perfil en la base de datos: " + err.message
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          error: "Usuario no encontrado"
        });
      }

      console.log("✅ Perfil actualizado correctamente. Filas afectadas:", result.affectedRows);

      res.json({
        success: true,
        message: "Perfil actualizado correctamente",
        data: {
          id: parseInt(id),
          nombre: updatedData.nombre,
          apellido: updatedData.apellido,
          documento: updatedData.documento,
          correo: updatedData.correo,
          telefono: updatedData.telefono,
          avatar: updatedData.avatar
        }
      });
    });

  } catch (err) {
    console.error("❌ Error interno:", err);
    
    if (err.message === "Usuario no encontrado") {
      return res.status(404).json({
        success: false,
        error: err.message
      });
    }
    
    res.status(500).json({
      success: false,
      error: "Error interno del servidor: " + err.message
    });
  }
});

/**
 * 🧩 Ruta: GET /auth/profile/:id
 * Descripción: Obtener datos del perfil de un usuario
 */
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ 
        success: false, 
        error: "Falta el ID del usuario" 
      });
    }

    db.query(
      "SELECT id, nombre, apellido, documento, correo, telefono, avatar, estado, id_rol FROM usuarios WHERE id = ?",
      [id],
      (err, results) => {
        if (err) {
          console.error("❌ Error al obtener perfil:", err);
          return res.status(500).json({
            success: false,
            error: "Error al obtener el perfil"
          });
        }

        if (results.length === 0) {
          return res.status(404).json({
            success: false,
            error: "Usuario no encontrado"
          });
        }

        const user = results[0];
        
        // Limpiar datos sensibles
        delete user.contrasena;
        
        res.json({
          success: true,
          data: user
        });
      }
    );

  } catch (err) {
    console.error("❌ Error interno al obtener perfil:", err);
    res.status(500).json({
      success: false,
      error: "Error interno del servidor"
    });
  }
});

module.exports = router;