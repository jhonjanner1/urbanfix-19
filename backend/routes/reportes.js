// routes/reportes.js
import express from "express";
import multer from "multer";
import mysql from "mysql2/promise";
import path from "path";
import fs from "fs";

const router = express.Router();

// --- Configuración multer para manejar archivos ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// --- Conexión MySQL (pool) ---
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "urbanfix_crud",
});

// --- Crear reporte CON archivos ---
router.post("/", upload.array("files", 5), async (req, res) => {
  try {
    let { descripcion, ubicacion, id_usuario, id_tipo_bache } = req.body;

    if (!descripcion || descripcion.trim() === "")
      descripcion = "Sin descripción";

    if (!ubicacion || !id_usuario || !id_tipo_bache) {
      return res.status(400).json({
        success: false,
        error:
          "Faltan campos requeridos: ubicacion, id_usuario, id_tipo_bache",
      });
    }

    const [result] = await db.query(
      "INSERT INTO reportes (id_usuario, titulo, descripcion, ubicacion, id_tipo_bache, fecha, estado) VALUES (?, ?, ?, ?, ?, NOW(), 'abierto')",
      [
        id_usuario,
        `Reporte ${Date.now()}`,
        descripcion,
        ubicacion,
        id_tipo_bache,
      ]
    );

    const reportId = result.insertId;

    // Guardar archivos si existen
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        await db.query(
          "INSERT INTO archivos_reporte (id_reporte, ruta, tipo) VALUES (?, ?, ?)",
          [reportId, file.path, file.mimetype]
        );
      }
    }

    res.json({
      success: true,
      id_reporte: reportId,
      message: "Reporte creado exitosamente",
    });
  } catch (err) {
    console.error("❌ Error en crear reporte:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- Helper para mapear reportes ---
const mapReport = (report, files) => ({
  id: report.id,  // 👈 ya confirmamos que existe
  titulo: report.titulo || `Reporte ${report.id}`,
  location: report.ubicacion,
  desc: report.descripcion,
  estado: report.estado,
  severity: report.tipo_bache,
  usuario:
    `${report.nombre || ""} ${report.apellido || ""}`.trim() ||
    "Usuario desconocido",
  img: files.find((f) => f.tipo.startsWith("image/"))?.url || null,
  video: files.find((f) => f.tipo.startsWith("video/"))?.url || null,
  coords: null,
  archivos: files,
});

// --- Actualizar reporte COMPLETO ---
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { severity, estado, comentario } = req.body;

    console.log("📝 Recibiendo solicitud de edición para reporte:", id);
    console.log("📊 Datos recibidos:", { severity, estado, comentario });

    // Verificar que el reporte existe
    const [reporteExistente] = await db.query(
      "SELECT id FROM reportes WHERE id = ?",
      [id]
    );

    if (reporteExistente.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Reporte no encontrado"
      });
    }

    // Construir la consulta de actualización dinámicamente
    let updateFields = [];
    let updateValues = [];

    if (severity) {
      // Convertir severidad a id_tipo_bache
      let id_tipo_bache;
      switch(severity) {
        case "Alta": id_tipo_bache = 1; break;
        case "Media": id_tipo_bache = 2; break;
        case "Baja": id_tipo_bache = 3; break;
        default: id_tipo_bache = 2;
      }
      updateFields.push("id_tipo_bache = ?");
      updateValues.push(id_tipo_bache);
    }

    if (estado) {
      // Mapear estados del frontend a estados del backend si es necesario
      const estadoMapeado = estado; // Puedes agregar mapeo aquí si es necesario
      updateFields.push("estado = ?");
      updateValues.push(estadoMapeado);
    }

    // Si no hay campos para actualizar
    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: "No se proporcionaron campos para actualizar"
      });
    }

    updateValues.push(id);

    const query = `UPDATE reportes SET ${updateFields.join(", ")} WHERE id = ?`;
    
    console.log("🔧 Ejecutando query:", query);
    console.log("📋 Valores:", updateValues);

    const [result] = await db.query(query, updateValues);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: "No se pudo actualizar el reporte"
      });
    }

    // Si se proporcionó un comentario, agregarlo
    if (comentario && comentario.trim() !== "") {
      console.log("💬 Agregando comentario desde edición...");
      
      // Necesitas el ID de usuario - podrías recibirlo en el body o usar uno por defecto
      const id_usuario = req.body.id_usuario || 1; // Usar un valor por defecto o recibirlo del frontend
      
      await db.query(
        `INSERT INTO comentarios_reportes 
         (id_reporte, id_usuario, comentario) 
         VALUES (?, ?, ?)`,
        [id, id_usuario, comentario.trim()]
      );
    }

    console.log("✅ Reporte actualizado correctamente");

    res.json({
      success: true,
      message: "Reporte actualizado correctamente",
      data: {
        id: parseInt(id),
        severity: severity,
        estado: estado
      }
    });

  } catch (error) {
    console.error("❌ Error completo al actualizar reporte:", error);
    res.status(500).json({
      success: false,
      error: "Error del servidor al actualizar reporte: " + error.message
    });
  }
});


// --- Obtener TODOS los reportes ---
router.get("/", async (req, res) => {
  try {
    const [reports] = await db.query(`
      SELECT r.*, u.nombre, u.apellido, tb.nombre as tipo_bache
      FROM reportes r
      LEFT JOIN usuarios u ON r.id_usuario = u.id
      LEFT JOIN tipos_bache tb ON r.id_tipo_bache = tb.id
      ORDER BY r.fecha DESC
    `);

    const mappedReports = [];

    for (const report of reports) {
      const [files] = await db.query(
        "SELECT ruta, tipo FROM archivos_reporte WHERE id_reporte = ?",
        [report.id]
      );

      // ✅ NUEVO: Obtener comentarios del reporte
      const [comentarios] = await db.query(
        `SELECT c.*, u.nombre as usuario_nombre
         FROM comentarios_reportes c
         JOIN usuarios u ON c.id_usuario = u.id
         WHERE c.id_reporte = ?
         ORDER BY c.fecha_creado ASC`,
        [report.id]
      );

      const mappedFiles = files.map((f) => ({
        url: path.join("/", f.ruta).replace(/\\/g, "/"),
        tipo: f.tipo,
      }));

      // ✅ NUEVO: Incluir comentarios en el reporte mapeado
      const mappedReport = mapReport(report, mappedFiles);
      mappedReport.comentarios = comentarios; // Agregar comentarios

      mappedReports.push(mappedReport);
    }

    res.json({ success: true, data: mappedReports });
  } catch (err) {
    console.error("❌ Error en GET /reportes:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- Obtener reportes por usuario ---
// --- Obtener reportes por usuario ---
router.get("/usuario/:id_usuario", async (req, res) => {
  try {
    const [reports] = await db.query(
      `
      SELECT r.*, u.nombre, u.apellido, tb.nombre as tipo_bache
      FROM reportes r
      LEFT JOIN usuarios u ON r.id_usuario = u.id
      LEFT JOIN tipos_bache tb ON r.id_tipo_bache = tb.id
      WHERE r.id_usuario = ?
      ORDER BY r.fecha DESC
    `,
      [req.params.id_usuario]
    );

    const mappedReports = [];

    for (const report of reports) {
      const [files] = await db.query(
        "SELECT ruta, tipo FROM archivos_reporte WHERE id_reporte = ?",
        [report.id]
      );

      // ✅ NUEVO: Obtener comentarios del reporte
      const [comentarios] = await db.query(
        `SELECT c.*, u.nombre as usuario_nombre
         FROM comentarios_reportes c
         JOIN usuarios u ON c.id_usuario = u.id
         WHERE c.id_reporte = ?
         ORDER BY c.fecha_creado ASC`,
        [report.id]
      );

      const mappedFiles = files.map((f) => ({
        url: path.join("/", f.ruta).replace(/\\/g, "/"),
        tipo: f.tipo,
      }));

      // ✅ NUEVO: Incluir comentarios en el reporte mapeado
      const mappedReport = mapReport(report, mappedFiles);
      mappedReport.comentarios = comentarios; // Agregar comentarios

      mappedReports.push(mappedReport);
    }

    res.json({ success: true, data: mappedReports });
  } catch (err) {
    console.error("❌ Error en GET /usuario:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- Eliminar reporte ---
router.delete("/:id_reporte", async (req, res) => {
  try {
    const reportId = req.params.id_reporte;

    const [files] = await db.query(
      "SELECT ruta FROM archivos_reporte WHERE id_reporte = ?",
      [reportId]
    );
    for (const f of files) {
      try {
        fs.unlinkSync(f.ruta);
      } catch (err) {
        console.warn("No se pudo borrar archivo:", f.ruta, err.message);
      }
    }

    await db.query("DELETE FROM archivos_reporte WHERE id_reporte = ?", [
      reportId,
    ]);
    await db.query("DELETE FROM reportes WHERE id = ?", [reportId]);

    res.json({ success: true, message: "Reporte eliminado correctamente" });
  } catch (err) {
    console.error("❌ Error en DELETE reporte:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- Actualizar estado ---
router.patch("/:id_reporte", async (req, res) => {
  const { id_reporte } = req.params;
  const { estado } = req.body;

  const estadosValidos = ["abierto", "en_progreso", "resuelto", "cancelado"];

  if (!estadosValidos.includes(estado)) {
  return res.status(400).json({ 
    success: false, 
    error: `Estado inválido. Debe ser: ${estadosValidos.join(", ")}` 
  });
}

  try {
    const [result] = await db.query(
      "UPDATE reportes SET estado = ? WHERE id = ?",
      [estado, id_reporte]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        error: "No se encontró el reporte o ya tiene ese estado" 
      });
    }

    res.json({ success: true, message: "Estado actualizado" });
  } catch (err) {
    console.error("❌ Error en PATCH reporte:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ========================
// ENDPOINTS DE COMENTARIOS
// ========================

// --- POST /reportes/:id/comentarios ---
router.post("/:id/comentarios", async (req, res) => {
  try {
    console.log("📝 Recibiendo solicitud de comentario...");
    console.log("Params:", req.params);
    console.log("Body:", req.body);

    const { id } = req.params;
    const { id_usuario, comentario } = req.body;

    if (!id_usuario || !comentario) {
      console.log("❌ Faltan datos obligatorios");
      return res.status(400).json({ 
        success: false, 
        error: "ID de usuario y comentario son obligatorios" 
      });
    }

    // Verificar que el reporte existe
    console.log("🔍 Verificando existencia del reporte:", id);
    const [reporte] = await db.query(
      'SELECT id FROM reportes WHERE id = ?',
      [id]
    );

    if (reporte.length === 0) {
      console.log("❌ Reporte no encontrado");
      return res.status(404).json({ 
        success: false, 
        error: 'Reporte no encontrado' 
      });
    }

    console.log("✅ Reporte encontrado, insertando comentario...");

    // Insertar el comentario
    const [result] = await db.query(
      `INSERT INTO comentarios_reportes 
       (id_reporte, id_usuario, comentario) 
       VALUES (?, ?, ?)`,
      [id, id_usuario, comentario]
    );

    console.log("✅ Comentario insertado, ID:", result.insertId);

    // Obtener el comentario recién creado con información del usuario
    const [comentarioCreado] = await db.query(
      `SELECT c.*, u.nombre as usuario_nombre
       FROM comentarios_reportes c
       JOIN usuarios u ON c.id_usuario = u.id
       WHERE c.id = ?`,
      [result.insertId]
    );

    console.log("✅ Comentario creado:", comentarioCreado[0]);

    res.json({
      success: true,
      message: 'Comentario agregado correctamente',
      data: comentarioCreado[0]
    });

  } catch (error) {
    console.error('❌ Error completo al agregar comentario:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error del servidor al guardar comentario: ' + error.message 
    });
  }
});

// --- GET /reportes/:id/comentarios ---
router.get("/:id/comentarios", async (req, res) => {
  try {
    const { id } = req.params;

    const [comentarios] = await db.query(
      `SELECT c.*, u.nombre as usuario_nombre
       FROM comentarios_reportes c
       JOIN usuarios u ON c.id_usuario = u.id
       WHERE c.id_reporte = ?
       ORDER BY c.fecha_creado ASC`,
      [id]
    );

    res.json({
      success: true,
      data: comentarios
    });

  } catch (error) {
    console.error('Error al obtener comentarios:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error del servidor al obtener comentarios' 
    });
  }
});

export default router;