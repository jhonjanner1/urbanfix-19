const express = require("express");
const db = require("../config/database");

const router = express.Router();

// ✅ Obtener todos los usuarios
router.get("/", (req, res) => {
  db.query("SELECT * FROM usuarios", (err, results) => {
    if (err) {
      console.error("❌ Error al obtener usuarios:", err);
      return res.status(500).json({ error: "Error al obtener usuarios" });
    }
    res.json(results);
  });
});

// ✅ Eliminar usuario
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM usuarios WHERE id = ?", [id], (err) => {
    if (err) {
      console.error("❌ Error eliminando usuario:", err);
      return res.status(500).json({ error: "Error eliminando usuario" });
    }
    res.json({ message: "Usuario eliminado" });
  });
});

// ✅ Bloquear usuario
router.patch("/:id/bloquear", (req, res) => {
  const { id } = req.params;
  db.query("UPDATE usuarios SET estado = 'bloqueado' WHERE id = ?", [id], (err) => {
    if (err) {
      console.error("❌ Error bloqueando usuario:", err);
      return res.status(500).json({ error: "Error bloqueando usuario" });
    }
    res.json({ message: "Usuario bloqueado" });
  });
});

// ✅ Desbloquear usuario
router.patch("/:id/desbloquear", (req, res) => {
  const { id } = req.params;
  db.query("UPDATE usuarios SET estado = 'activo' WHERE id = ?", [id], (err) => {
    if (err) {
      console.error("❌ Error desbloqueando usuario:", err);
      return res.status(500).json({ error: "Error desbloqueando usuario" });
    }
    res.json({ message: "Usuario desbloqueado" });
  });
});

module.exports = router;
