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

// 🔔 Función para crear notificaciones
const crearNotificacion = async (idUsuario, tipo, titulo, mensaje, idReporte = null, idComentario = null) => {
    try {
        const query = `
            INSERT INTO notificaciones (id_usuario, tipo, titulo, mensaje, id_reporte, id_comentario)
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        
        await db.execute(query, [idUsuario, tipo, titulo, mensaje, idReporte, idComentario]);
        
        console.log(`✅ Notificación creada para usuario ${idUsuario}: ${titulo}`);
    } catch (error) {
        console.error('Error al crear notificación:', error);
    }
};

// 🔔 Función para obtener administradores
const obtenerAdministradores = async () => {
    try {
        const [rows] = await db.execute(
            'SELECT id FROM usuarios WHERE rol = "administrador"'
        );
        return rows;
    } catch (error) {
        console.error('Error al obtener administradores:', error);
        return [];
    }
};

// --- Crear reporte CON archivos Y notificaciones ---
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
      "INSERT INTO reportes (id_usuario, titulo, descripcion, ubicacion, id_tipo_bache, fecha, estado) VALUES (?, ?, ?, ?, ?, NOW(), 'pendiente')",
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

    // 🔔 CREAR NOTIFICACIÓN PARA EL USUARIO QUE CREÓ EL REPORTE
    await crearNotificacion(
        id_usuario,
        'reporte_creado',
        '✅ Reporte creado exitosamente',
        `Tu reporte en ${ubicacion} ha sido creado y está en estado "pendiente"`,
        reportId
    );

    // 🔔 NOTIFICAR A ADMINISTRADORES SOBRE NUEVO REPORTE
    const administradores = await obtenerAdministradores();
    for (const admin of administradores) {
        await crearNotificacion(
            admin.id,
            'nuevo_reporte',
            '📝 Nuevo reporte creado',
            `Un nuevo reporte ha sido creado en ${ubicacion}`,
            reportId
        );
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

// --- Actualizar reporte COMPLETO CON NOTIFICACIONES ---
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { severity, estado, comentario, id_usuario } = req.body;

    console.log("📝 Recibiendo solicitud de edición para reporte:", id);
    console.log("📊 Datos recibidos:", { severity, estado, comentario, id_usuario });

    // Verificar que el reporte existe
    const [reporteExistente] = await db.query(
      "SELECT id, id_usuario, ubicacion FROM reportes WHERE id = ?",
      [id]
    );

    if (reporteExistente.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Reporte no encontrado"
      });
    }

    const reporte = reporteExistente[0];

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

    // 🔔 NOTIFICAR AL DUEÑO DEL REPORTE SOBRE CAMBIOS
    if (estado && reporte.id_usuario !== id_usuario) {
        await crearNotificacion(
            reporte.id_usuario,
            'estado_actualizado',
            '🔄 Estado de reporte actualizado',
            `El estado de tu reporte en ${reporte.ubicacion} ha cambiado a "${estado.replace('_', ' ')}"`,
            parseInt(id)
        );
    }

    // Si se proporcionó un comentario, agregarlo
    if (comentario && comentario.trim() !== "") {
      console.log("💬 Agregando comentario desde edición...");
      
      // Usar el ID de usuario que viene en la petición
      const usuarioId = id_usuario || 1;
      
      await db.query(
        `INSERT INTO comentarios_reportes 
         (id_reporte, id_usuario, comentario) 
         VALUES (?, ?, ?)`,
        [id, usuarioId, comentario.trim()]
      );

      // 🔔 NOTIFICAR AL DUEÑO DEL REPORTE SOBRE EL COMENTARIO (si no es el mismo)
      if (reporte.id_usuario !== usuarioId) {
          const [usuarioRows] = await db.query(
              'SELECT nombre FROM usuarios WHERE id = ?',
              [usuarioId]
          );
          const usuarioNombre = usuarioRows[0]?.nombre || 'Un usuario';

          await crearNotificacion(
              reporte.id_usuario,
              'nuevo_comentario',
              '💬 Nuevo comentario en tu reporte',
              `${usuarioNombre} comentó en tu reporte de ${reporte.ubicacion}: "${comentario}"`,
              parseInt(id)
          );
      }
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

      // ✅ Obtener comentarios del reporte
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

      // ✅ Incluir comentarios en el reporte mapeado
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

      // ✅ Obtener comentarios del reporte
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

      // ✅ Incluir comentarios en el reporte mapeado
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

  const estadosValidos = ["pendiente", "en_progreso", "resuelto", "rechazado"];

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
// ENDPOINTS DE COMENTARIOS CON NOTIFICACIONES
// ========================

// --- POST /reportes/:id/comentarios CON NOTIFICACIONES ---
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
    const [reporteRows] = await db.query(
      'SELECT id, id_usuario, ubicacion FROM reportes WHERE id = ?',
      [id]
    );

    if (reporteRows.length === 0) {
      console.log("❌ Reporte no encontrado");
      return res.status(404).json({ 
        success: false, 
        error: 'Reporte no encontrado' 
      });
    }

    const reporte = reporteRows[0];
    console.log("✅ Reporte encontrado, insertando comentario...");

    // Insertar el comentario
    const [result] = await db.query(
      `INSERT INTO comentarios_reportes 
       (id_reporte, id_usuario, comentario) 
       VALUES (?, ?, ?)`,
      [id, id_usuario, comentario]
    );

    const nuevoComentarioId = result.insertId;
    console.log("✅ Comentario insertado, ID:", nuevoComentarioId);

    // Obtener información del usuario que comenta
    const [usuarioRows] = await db.query(
      'SELECT nombre FROM usuarios WHERE id = ?',
      [id_usuario]
    );
    const usuarioNombre = usuarioRows[0]?.nombre || 'Un usuario';

    // 🔔 NOTIFICAR AL DUEÑO DEL REPORTE (si no es el mismo que comenta)
    if (reporte.id_usuario !== id_usuario) {
      await crearNotificacion(
          reporte.id_usuario,
          'nuevo_comentario',
          '💬 Nuevo comentario en tu reporte',
          `${usuarioNombre} comentó en tu reporte de ${reporte.ubicacion}: "${comentario}"`,
          parseInt(id),
          nuevoComentarioId
      );
    }

    // 🔔 NOTIFICAR A OTROS USUARIOS QUE COMENTARON EN ESTE REPORTE
    const [comentadoresRows] = await db.execute(
        `SELECT DISTINCT id_usuario 
         FROM comentarios_reportes 
         WHERE id_reporte = ? AND id_usuario != ? AND id_usuario != ?`,
        [id, id_usuario, reporte.id_usuario]
    );

    for (const row of comentadoresRows) {
        await crearNotificacion(
            row.id_usuario,
            'nuevo_comentario',
            '💬 Nuevo comentario en reporte seguido',
            `${usuarioNombre} también comentó en el reporte de ${reporte.ubicacion}`,
            parseInt(id),
            nuevoComentarioId
        );
    }

    // Obtener el comentario recién creado con información del usuario
    const [comentarioCreado] = await db.query(
      `SELECT c.*, u.nombre as usuario_nombre
       FROM comentarios_reportes c
       JOIN usuarios u ON c.id_usuario = u.id
       WHERE c.id = ?`,
      [nuevoComentarioId]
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