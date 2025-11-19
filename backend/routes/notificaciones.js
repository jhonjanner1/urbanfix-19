// routes/notificaciones.js
import express from "express";
import mysql from "mysql2/promise";

const router = express.Router();

// --- Conexión MySQL (pool) ---
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "urbanfix_crud",
});

// 🔔 Obtener notificaciones del usuario
router.get("/:idUsuario", async (req, res) => {
    try {
        const { idUsuario } = req.params;
        
        const query = `
            SELECT n.*, r.ubicacion as reporte_ubicacion
            FROM notificaciones n
            LEFT JOIN reportes r ON n.id_reporte = r.id
            WHERE n.id_usuario = ?
            ORDER BY n.fecha_creado DESC
            LIMIT 50
        `;
        
        const [notificaciones] = await db.execute(query, [idUsuario]);
        
        res.json({
            success: true,
            data: notificaciones
        });
    } catch (error) {
        console.error('Error al obtener notificaciones:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// 🔔 Marcar notificación como leída
router.put("/:idNotificacion/leer", async (req, res) => {
    try {
        const { idNotificacion } = req.params;
        
        const query = 'UPDATE notificaciones SET leida = TRUE WHERE id = ?';
        await db.execute(query, [idNotificacion]);
        
        res.json({
            success: true,
            message: 'Notificación marcada como leída'
        });
    } catch (error) {
        console.error('Error al marcar notificación:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// 🔔 Marcar todas como leídas
router.put("/usuario/:idUsuario/leer-todas", async (req, res) => {
    try {
        const { idUsuario } = req.params;
        
        const query = 'UPDATE notificaciones SET leida = TRUE WHERE id_usuario = ? AND leida = FALSE';
        await db.execute(query, [idUsuario]);
        
        res.json({
            success: true,
            message: 'Todas las notificaciones marcadas como leídas'
        });
    } catch (error) {
        console.error('Error al marcar notificaciones:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// 🔔 Obtener cantidad de notificaciones no leídas
router.get("/:idUsuario/no-leidas", async (req, res) => {
    try {
        const { idUsuario } = req.params;
        
        const query = 'SELECT COUNT(*) as count FROM notificaciones WHERE id_usuario = ? AND leida = FALSE';
        const [result] = await db.execute(query, [idUsuario]);
        
        res.json({
            success: true,
            data: {
                noLeidas: result[0].count
            }
        });
    } catch (error) {
        console.error('Error al contar notificaciones no leídas:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

export default router;