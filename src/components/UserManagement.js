import React, { useState, useEffect } from "react";

function UserManagement() {
  const [usuarios, setUsuarios] = useState([]);

  // 🔹 Traer usuarios desde la API
  useEffect(() => {
    fetch("http://localhost:4000/users")
      .then(res => res.json())
      .then(data => setUsuarios(data))
      .catch(err => console.error("❌ Error cargando usuarios:", err));
  }, []);

  // 🔹 Eliminar usuario
  const eliminarUsuario = (id) => {
    fetch(`http://localhost:4000/users/${id}`, { method: "DELETE" })
      .then(() => setUsuarios(usuarios.filter(u => u.id !== id)))
      .catch(err => console.error("❌ Error eliminando usuario:", err));
  };

  // 🔹 Bloquear usuario
  const bloquearUsuario = (id) => {
    fetch(`http://localhost:4000/users/${id}/bloquear`, { method: "PATCH" })
      .then(() => {
        setUsuarios(usuarios.map(u =>
          u.id === id ? { ...u, estado: "bloqueado" } : u
        ));
      })
      .catch(err => console.error("❌ Error bloqueando usuario:", err));
  };

  // 🔹 Desbloquear usuario
  const desbloquearUsuario = (id) => {
    fetch(`http://localhost:4000/users/${id}/desbloquear`, { method: "PATCH" })
      .then(() => {
        setUsuarios(usuarios.map(u =>
          u.id === id ? { ...u, estado: "activo" } : u
        ));
      })
      .catch(err => console.error("❌ Error desbloqueando usuario:", err));
  };

  return (
    <div>
      <h2>Gestión de Usuarios</h2>
      {usuarios.length === 0 && <p>No hay usuarios registrados.</p>}
      {usuarios.map(u => (
        <div key={u.id} className="card">
          <h3>{u.nombre} {u.apellido}</h3>
          <p><strong>Email:</strong> {u.correo}</p>
          <p><strong>Rol:</strong> {u.id_rol === 1 ? "Administrador" : u.id_rol === 2 ? "Usuario" : "JAC"}</p>
          <p><strong>Estado:</strong> {u.estado}</p>

          {/* 🔹 Fecha y hora de registro del usuario */}
          <p>
            <strong>Registrado en:</strong>{" "}
            {u.creado_en ? new Date(u.creado_en).toLocaleString() : "No disponible"}
          </p>

          {/* 🔹 Si es JAC, mostrar también la fecha de registro de la JAC */}
          {u.id_rol === 3 && (
            <p>
              <strong>Registro JAC:</strong>{" "}
              {u.creado_en_jac ? new Date(u.creado_en_jac).toLocaleString() : "—"}
            </p>
          )}

          {u.estado === "activo" ? (
            <button onClick={() => bloquearUsuario(u.id)}>🔒 Bloquear</button>
          ) : (
            <button onClick={() => desbloquearUsuario(u.id)}>🔓 Desbloquear</button>
          )}
          <button onClick={() => eliminarUsuario(u.id)}>🗑️ Eliminar</button>
        </div>
      ))}
    </div>
  );
}

export default UserManagement;
