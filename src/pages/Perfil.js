import React, { useState } from "react";
import "./Perfil.css";
import defaultAvatar from "../assets/images/logoUrban.png";

export default function Perfil({ user, onUpdateUser, goBack }) {
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    id: user.id || "",
    nombre: user.nombre || "",
    apellido: user.apellido || "",
    documento: user.documento || "",
    correo: user.correo || "",
    telefono: user.telefono || "",
    contrasena: "",
    id_rol: user.id_rol || "",
    id_junta: user.id_junta || "",
    estado: user.estado || "inactivo",
    avatar: user.avatar || ""
  });

  const [loading, setLoading] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Por favor, selecciona un archivo de imagen válido");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("La imagen no debe superar los 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setForm((f) => ({ ...f, avatar: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!form.nombre?.trim()) return alert("El nombre es obligatorio");
    if (!form.apellido?.trim()) return alert("El apellido es obligatorio");
    if (!form.documento?.trim()) return alert("El documento es obligatorio");
    if (!form.correo?.trim()) return alert("El correo es obligatorio");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.correo)) {
      return alert("Por favor ingresa un correo electrónico válido");
    }

    if (form.contrasena) {
      if (form.contrasena.length < 6) {
        return alert("La contraseña debe tener al menos 6 caracteres");
      }
      if (form.contrasena !== confirmPassword) {
        return alert("Las contraseñas no coinciden");
      }
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:4000/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id,
          nombre: form.nombre,
          apellido: form.apellido,
          documento: form.documento,
          correo: form.correo,
          telefono: form.telefono,
          contrasena: form.contrasena || undefined,
          avatar: form.avatar
        })
      });

      const data = await res.json();

      if (data.success) {
        alert("Perfil actualizado correctamente");
        onUpdateUser(form);
        setEditMode(false);
        setConfirmPassword("");
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      alert("Error al conectarse con el servidor: " + err.message);
    }

    setLoading(false);
  };

  const getRolName = (id_rol) => {
    const roles = {
      1: "Administrador",
      2: "Usuario",
      3: "Moderador"
    };
    return roles[id_rol] || "Desconocido";
  };

  const getEstadoBadge = (estado) => {
    return estado === "activo" ? "Activo" : "Inactivo";
  };

  return (
    <div className="perfil-container">
      <div className="perfil-header">
        <h1>Mi Perfil</h1>
        <p>Gestiona tu información personal</p>
      </div>

      <div className="perfil-content">
        <div className="perfil-card">
          <div className="perfil-avatar-section">
            <div className="avatar-container">
              <img
                src={form.avatar || defaultAvatar}
                alt="Avatar del usuario"
                className="avatar-image"
              />
              {editMode && (
                <div className="avatar-actions">
                  <label className="avatar-upload-btn">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatar}
                    />
                    Cambiar Foto
                  </label>
                </div>
              )}
            </div>

            <div className="user-status">
              <span className={`status-badge ${form.estado}`}>
                {getEstadoBadge(form.estado)}
              </span>
              <span className="role-badge">{getRolName(form.id_rol)}</span>
            </div>
          </div>

          <div className="perfil-info-section">
            <div className="info-grid">
              <div className="info-group">
                <label className="info-label">Nombre</label>
                {editMode ? (
                  <input
                    type="text"
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    className="info-input"
                    placeholder="Ingresa tu nombre"
                  />
                ) : (
                  <p className="info-value">{form.nombre}</p>
                )}
              </div>

              <div className="info-group">
                <label className="info-label">Apellido</label>
                {editMode ? (
                  <input
                    type="text"
                    name="apellido"
                    value={form.apellido}
                    onChange={handleChange}
                    className="info-input"
                    placeholder="Ingresa tu apellido"
                  />
                ) : (
                  <p className="info-value">{form.apellido}</p>
                )}
              </div>

              <div className="info-group">
                <label className="info-label">Documento</label>
                {editMode ? (
                  <input
                    type="text"
                    name="documento"
                    value={form.documento}
                    onChange={handleChange}
                    className="info-input"
                    placeholder="Número de documento"
                  />
                ) : (
                  <p className="info-value">{form.documento}</p>
                )}
              </div>

              <div className="info-group">
                <label className="info-label">Correo Electrónico</label>
                {editMode ? (
                  <input
                    type="email"
                    name="correo"
                    value={form.correo}
                    onChange={handleChange}
                    className="info-input"
                    placeholder="tu@correo.com"
                  />
                ) : (
                  <p className="info-value">{form.correo}</p>
                )}
              </div>

              <div className="info-group">
                <label className="info-label">Teléfono</label>
                {editMode ? (
                  <input
                    type="tel"
                    name="telefono"
                    value={form.telefono}
                    onChange={handleChange}
                    className="info-input"
                    placeholder="Número de teléfono"
                  />
                ) : (
                  <p className="info-value">
                    {form.telefono || "No especificado"}
                  </p>
                )}
              </div>

              <div className="info-group">
                <label className="info-label">ID de Usuario</label>
                <p className="info-value id-value">{form.id}</p>
              </div>
            </div>

            {editMode && (
              <div className="password-section">
                <h3>Cambiar Contraseña</h3>
                <div className="password-grid">
                  <div className="info-group">
                    <label className="info-label">Nueva Contraseña</label>
                    <input
                      type="password"
                      name="contrasena"
                      value={form.contrasena}
                      onChange={handleChange}
                      className="info-input"
                      placeholder="Dejar en blanco para no cambiar"
                    />
                  </div>
                  <div className="info-group">
                    <label className="info-label">Confirmar Contraseña</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="info-input"
                      placeholder="Repite la nueva contraseña"
                    />
                  </div>
                </div>
                <p className="password-hint">
                  La contraseña debe tener al menos 6 caracteres
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="perfil-actions">
          {editMode ? (
            <>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setEditMode(false);
                  setForm({
                    id: user.id || "",
                    nombre: user.nombre || "",
                    apellido: user.apellido || "",
                    documento: user.documento || "",
                    correo: user.correo || "",
                    telefono: user.telefono || "",
                    contrasena: "",
                    id_rol: user.id_rol || "",
                    id_junta: user.id_junta || "",
                    estado: user.estado || "inactivo",
                    avatar: user.avatar || ""
                  });
                  setConfirmPassword("");
                }}
                disabled={loading}
              >
                Cancelar
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Guardando...
                  </>
                ) : (
                  "Guardar Cambios"
                )}
              </button>
            </>
          ) : (
            <>
              <button
                className="btn btn-primary"
                onClick={() => setEditMode(true)}
              >
                Editar Perfil
              </button>
              {goBack && (
                <button className="btn btn-secondary" onClick={goBack}>
                  Volver
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
