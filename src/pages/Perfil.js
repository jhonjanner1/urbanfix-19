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

// En tu componente Perfil.jsx, modifica la función handleAvatar:

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Por favor, selecciona un archivo de imagen válido");
      return;
    }

    // Reducir el límite de tamaño a 500KB
    if (file.size > 500 * 1024) {
      alert("La imagen no debe superar los 500KB");
      e.target.value = ""; // Limpiar el input
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      // Comprimir la imagen antes de guardarla
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Redimensionar a máximo 150x150px
        const MAX_SIZE = 150;
        let width = img.width;
        let height = img.height;
        
        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convertir a base64 con calidad reducida
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
        setForm(f => ({ ...f, avatar: compressedBase64 }));
      };
      
      img.src = reader.result;
    };
    
    reader.onerror = () => {
      alert("Error al leer la imagen");
      e.target.value = ""; // Limpiar el input
    };
    
    reader.readAsDataURL(file);
  };

// En tu componente Perfil.jsx, modifica la función handleSave:

  const handleSave = async () => {
    // Validaciones más flexibles - solo validar email si se está cambiando
    if (form.correo && form.correo.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(form.correo)) {
        return alert("Por favor ingresa un correo electrónico válido");
      }
    }

    // Validar contraseña solo si se está intentando cambiar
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
      // Preparar datos para enviar - enviar undefined para campos vacíos/no cambiados
      const updateData = {
        id: form.id
      };

      // Solo incluir campos que tienen valor Y son diferentes del original
      // Si el campo está vacío, enviar undefined para que el backend mantenga el valor actual
      if (form.nombre !== user.nombre) {
        updateData.nombre = form.nombre && form.nombre.trim() ? form.nombre : undefined;
      }
      if (form.apellido !== user.apellido) {
        updateData.apellido = form.apellido && form.apellido.trim() ? form.apellido : undefined;
      }
      if (form.documento !== user.documento) {
        updateData.documento = form.documento && form.documento.trim() ? form.documento : undefined;
      }
      if (form.correo !== user.correo) {
        updateData.correo = form.correo && form.correo.trim() ? form.correo : undefined;
      }
      if (form.telefono !== user.telefono) {
        updateData.telefono = form.telefono && form.telefono.trim() ? form.telefono : undefined;
      }
      if (form.contrasena) {
        updateData.contrasena = form.contrasena;
      }
      if (form.avatar !== user.avatar) {
        updateData.avatar = form.avatar && form.avatar.trim() ? form.avatar : undefined;
      }

      // Verificar que hay al menos un campo para actualizar (más allá del ID)
      const camposParaActualizar = Object.keys(updateData).filter(key => 
        key !== 'id' && updateData[key] !== undefined
      ).length;
      
      if (camposParaActualizar === 0) {
        alert("No hay cambios para guardar");
        setLoading(false);
        return;
      }

      console.log("Enviando datos de actualización:", updateData);

      const res = await fetch("http://localhost:4000/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData)
      });

      const data = await res.json();

      if (data.success) {
        alert("✅ Perfil actualizado correctamente");
        
        // Actualizar el usuario con los nuevos datos
        const updatedUser = {
          ...user,
          ...updateData
        };
        // Limpiar campos undefined
        Object.keys(updatedUser).forEach(key => {
          if (updatedUser[key] === undefined) {
            delete updatedUser[key];
          }
        });
        
        onUpdateUser(updatedUser);
        setEditMode(false);
        setConfirmPassword("");
        setForm(f => ({ ...f, contrasena: "" })); // Limpiar contraseña
      } else {
        alert("❌ Error: " + (data.error || "No se pudo actualizar el perfil"));
      }
    } catch (err) {
      console.error("Error completo:", err);
      alert("❌ Error al conectarse con el servidor: " + err.message);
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

  // Función para cancelar edición
  const handleCancel = () => {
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
  };

  return (
    <div className="perfil-container">
      <div className="perfil-header">
        <h1>Mi Perfil</h1>
        <p>Gestiona tu información personal - Puedes cambiar cualquier campo individualmente</p>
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
                    📸 Cambiar Foto
                  </label>
                  {form.avatar && form.avatar !== user.avatar && (
                    <button 
                      className="avatar-remove-btn"
                      onClick={() => setForm(f => ({ ...f, avatar: user.avatar }))}
                    >
                      ❌ Restaurar
                    </button>
                  )}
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
                <label className="info-label">
                  Nombre {editMode && <span className="optional">(Opcional)</span>}
                </label>
                {editMode ? (
                  <input
                    type="text"
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    className="info-input"
                    placeholder={user.nombre || "Ingresa tu nombre"}
                  />
                ) : (
                  <p className="info-value">{form.nombre || "No especificado"}</p>
                )}
              </div>

              <div className="info-group">
                <label className="info-label">
                  Apellido {editMode && <span className="optional">(Opcional)</span>}
                </label>
                {editMode ? (
                  <input
                    type="text"
                    name="apellido"
                    value={form.apellido}
                    onChange={handleChange}
                    className="info-input"
                    placeholder={user.apellido || "Ingresa tu apellido"}
                  />
                ) : (
                  <p className="info-value">{form.apellido || "No especificado"}</p>
                )}
              </div>

              <div className="info-group">
                <label className="info-label">
                  Documento {editMode && <span className="optional">(Opcional)</span>}
                </label>
                {editMode ? (
                  <input
                    type="text"
                    name="documento"
                    value={form.documento}
                    onChange={handleChange}
                    className="info-input"
                    placeholder={user.documento || "Número de documento"}
                  />
                ) : (
                  <p className="info-value">{form.documento || "No especificado"}</p>
                )}
              </div>

              <div className="info-group">
                <label className="info-label">
                  Correo Electrónico {editMode && <span className="optional">(Opcional)</span>}
                </label>
                {editMode ? (
                  <input
                    type="email"
                    name="correo"
                    value={form.correo}
                    onChange={handleChange}
                    className="info-input"
                    placeholder={user.correo || "tu@correo.com"}
                  />
                ) : (
                  <p className="info-value">{form.correo || "No especificado"}</p>
                )}
              </div>

              <div className="info-group">
                <label className="info-label">
                  Teléfono {editMode && <span className="optional">(Opcional)</span>}
                </label>
                {editMode ? (
                  <input
                    type="tel"
                    name="telefono"
                    value={form.telefono}
                    onChange={handleChange}
                    className="info-input"
                    placeholder={user.telefono || "Número de teléfono"}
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
                <h3>🔒 Cambiar Contraseña (Opcional)</h3>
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
                  {form.contrasena && (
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
                  )}
                </div>
                {form.contrasena && (
                  <p className="password-hint">
                    💡 La contraseña debe tener al menos 6 caracteres
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="perfil-actions">
          {editMode ? (
            <>
              <button
                className="btn btn-secondary"
                onClick={handleCancel}
                disabled={loading}
              >
                ❌ Cancelar
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    💾 Guardando...
                  </>
                ) : (
                  "💾 Guardar Cambios"
                )}
              </button>
            </>
          ) : (
            <>
              <button
                className="btn btn-primary"
                onClick={() => setEditMode(true)}
              >
                ✏️ Editar Perfil
              </button>
              {goBack && (
                <button className="btn btn-secondary" onClick={goBack}>
                  ← Volver
                </button>
              )}
            </>
          )}
        </div>

        {editMode && (
          <div className="edit-hint">
            <p>💡 <strong>Puedes cambiar cualquier campo individualmente</strong></p>
            <p>• Solo se guardarán los campos que modifiques</p>
            <p>• Los campos marcados como (Opcional) no son obligatorios</p>
            <p>• La contraseña solo se cambia si la escribes</p>
          </div>
        )}
      </div>
    </div>
  );
}