const express = require("express");
const router = express.Router();
const db = require("../config/database");
const bcrypt = require("bcryptjs");

router.post("/", async (req, res) => {
  const { correo, newPassword } = req.body;

  if (!correo || !newPassword)
    return res.status(400).json({ error: "Datos incompletos" });

  db.query("SELECT * FROM usuarios WHERE correo = ?", [correo], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0)
      return res.status(404).json({ error: "Usuario no encontrado" });

    try {
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      db.query(
        "UPDATE usuarios SET contrasena = ? WHERE correo = ?",
        [hashedPassword, correo],
        (errUpdate) => {
          if (errUpdate)
            return res.status(500).json({ error: errUpdate.message });

          res.json({ message: "Contraseña cambiada correctamente" });
        }
      );
    } catch (error) {
      res.status(500).json({ error: "Error al actualizar la contraseña" });
    }
  });
});

module.exports = router;
