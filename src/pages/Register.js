import React, { useState, useEffect } from "react";
import "./Register.css";

function Register({ goLogin }) {
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    correo: "",
    documento: "",
    contrasena: "",
    confirmContrasena: "",
    id_rol: 2,
    localidad: "",
    direccion: "",
    telefono: "",
    correo_jac: "",
    nombre_jac: "",
    mayorEdad: false
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rolAnim, setRolAnim] = useState(false);
  const [showAgeModal, setShowAgeModal] = useState(false);
  const [showJacWarning, setShowJacWarning] = useState(false);

  const capitalize = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

  const validarSoloLetras = (str) =>
    /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]*$/.test(str);

  // Validación mejorada de email con dominios reales
  const validarEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return false;
    
    // Dominios de email más comunes y válidos
    const dominiosValidos = [
      'gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'icloud.com',
      'protonmail.com', 'aol.com', 'live.com', 'msn.com', 'yandex.com',
      'soy.sena.edu.co', 'sena.edu.co', 'edu.co', 'unal.edu.co', 'usb.ve',
      'ucv.ve', 'unesr.edu.ve', 'unimet.edu.ve', 'uneg.edu.ve', 'uc.edu.ve',
      'ubv.edu.ve', 'unexpo.edu.ve', 'unefa.edu.ve', 'iaes.edu.ve', 'unellez.edu.ve'
    ];
    
    const dominio = email.split('@')[1].toLowerCase();
    return dominiosValidos.some(dom => dominio === dom || dominio.endsWith('.' + dom));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === 'checkbox') {
      setFormData({ ...formData, [name]: checked });
      return;
    }

    if ((name === "nombre" || name === "apellido") && !validarSoloLetras(value))
      return;

    // Validación en tiempo real de campos obligatorios
    if (name === "nombre" || name === "apellido" || name === "correo" || 
        name === "documento" || name === "contrasena" || name === "confirmContrasena") {
      if (!value.trim()) {
        setErrors((prev) => ({
          ...prev,
          [name]: "Obligatorio"
        }));
      } else {
        setErrors((prev) => ({ ...prev, [name]: "" }));
      }
    }

    // Validación en tiempo real de la contraseña
    if (name === "contrasena") {
      if (value.length > 0 && value.length < 6) {
        setErrors((prev) => ({
          ...prev,
          contrasena: "❌ La contraseña debe tener al menos 6 caracteres"
        }));
      } else if (value.trim() && value.length >= 6) {
        setErrors((prev) => ({ ...prev, contrasena: "" }));
      }
    }

    // Validación en tiempo real del email
    if (name === "correo" && value) {
      if (!validarEmail(value)) {
        setErrors((prev) => ({
          ...prev,
          correo: "❌ Ingresa un correo electrónico válido"
        }));
      } else {
        setErrors((prev) => ({ ...prev, correo: "" }));
      }
    }

    // Validación en tiempo real del documento
    if (name === "documento" && value) {
      const soloNumeros = value.replace(/\D/g, '');
      if (soloNumeros.length < 6 || soloNumeros.length > 20) {
        setErrors((prev) => ({
          ...prev,
          documento: "❌ El documento debe tener entre 6 y 20 dígitos"
        }));
      } else {
        setErrors((prev) => ({ ...prev, documento: "" }));
      }
    }

    setFormData({ ...formData, [name]: value });

    // Limpiar errores de otros campos cuando se escriba en ellos
    if (name !== "contrasena" && name !== "correo" && name !== "documento") {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const handleRolChange = (rol) => {
    setFormData({ ...formData, id_rol: rol });
    setRolAnim(true);
    
    // Mostrar advertencia cuando seleccionen JAC
    if (rol === 3) {
      setShowJacWarning(true);
    } else {
      setShowJacWarning(false);
    }
  };

  useEffect(() => {
    if (rolAnim) {
      const timer = setTimeout(() => setRolAnim(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [rolAnim]);

  // Mostrar modal de verificación de edad cuando el usuario empiece a llenar el documento
  useEffect(() => {
    if (formData.documento.length >= 6 && !formData.mayorEdad) {
      setShowAgeModal(true);
    }
  }, [formData.documento, formData.mayorEdad]);

  const validateForm = () => {
    const newErrors = {};

    // Validaciones para campos obligatorios básicos
    if (!formData.nombre.trim()) newErrors.nombre = "Obligatorio";
    if (!formData.apellido.trim()) newErrors.apellido = "Obligatorio";
    
    // Validación mejorada de email
    if (!formData.correo.trim()) {
      newErrors.correo = "Obligatorio";
    } else if (!validarEmail(formData.correo)) {
      newErrors.correo = "❌ Ingresa un correo electrónico válido";
    }

    // Validación mejorada de documento para todos los países
    if (!formData.documento.trim()) {
      newErrors.documento = "Obligatorio";
    } else {
      const soloNumeros = formData.documento.replace(/\D/g, '');
      if (soloNumeros.length < 6 || soloNumeros.length > 20) {
        newErrors.documento = "❌ El documento debe tener entre 6 y 20 dígitos";
      }
    }

    // Verificación de mayoría de edad
    if (!formData.mayorEdad) {
      newErrors.mayorEdad = "❌ Debes ser mayor de edad para registrarte";
    }

    // Validación fuerte de contraseña
    if (!formData.contrasena) {
      newErrors.contrasena = "Obligatorio";
    } else if (formData.contrasena.length < 6) {
      newErrors.contrasena = "❌ La contraseña debe tener al menos 6 caracteres";
    }

    if (!formData.confirmContrasena)
      newErrors.confirmContrasena = "Obligatorio";
    else if (formData.contrasena !== formData.confirmContrasena)
      newErrors.confirmContrasena = "❌ Las contraseñas no coinciden";

    // Validaciones específicas para JAC
    if (formData.id_rol === 3) {
      if (!formData.nombre_jac.trim()) newErrors.nombre_jac = "Obligatorio";
      if (!formData.localidad.trim()) newErrors.localidad = "Obligatorio";
      if (!formData.direccion.trim()) newErrors.direccion = "Obligatorio";
      if (!formData.telefono.trim()) newErrors.telefono = "Obligatorio";
      if (!formData.correo_jac.trim()) newErrors.correo_jac = "Obligatorio";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validar que los campos obligatorios no estén vacíos
    if (!formData.nombre.trim()) {
      setErrors((prev) => ({ ...prev, nombre: "Obligatorio" }));
      setIsSubmitting(false);
      return;
    }

    if (!formData.apellido.trim()) {
      setErrors((prev) => ({ ...prev, apellido: "Obligatorio" }));
      setIsSubmitting(false);
      return;
    }

    if (!formData.correo.trim()) {
      setErrors((prev) => ({ ...prev, correo: "Obligatorio" }));
      setIsSubmitting(false);
      return;
    }

    if (!formData.documento.trim()) {
      setErrors((prev) => ({ ...prev, documento: "Obligatorio" }));
      setIsSubmitting(false);
      return;
    }

    // Validar contraseña antes de enviar
    if (!formData.contrasena || formData.contrasena.trim().length < 6) {
      setErrors((prev) => ({
        ...prev,
        contrasena: formData.contrasena ? "❌ La contraseña debe tener al menos 6 caracteres" : "Obligatorio"
      }));
      setIsSubmitting(false);
      return;
    }

    // Validar email
    if (!validarEmail(formData.correo)) {
      setErrors((prev) => ({
        ...prev,
        correo: "❌ Ingresa un correo electrónico válido"
      }));
      setIsSubmitting(false);
      return;
    }

    // Validar documento
    const soloNumerosDoc = formData.documento.replace(/\D/g, '');
    if (soloNumerosDoc.length < 6 || soloNumerosDoc.length > 20) {
      setErrors((prev) => ({
        ...prev,
        documento: "❌ El documento debe tener entre 6 y 20 dígitos"
      }));
      setIsSubmitting(false);
      return;
    }

    // Verificar mayoría de edad
    if (!formData.mayorEdad) {
      setIsSubmitting(false);
      return;
    }

    // Validar confirmación de contraseña
    if (!formData.confirmContrasena) {
      setErrors((prev) => ({ ...prev, confirmContrasena: "Obligatorio" }));
      setIsSubmitting(false);
      return;
    }

    if (formData.contrasena !== formData.confirmContrasena) {
      setErrors((prev) => ({
        ...prev,
        confirmContrasena: "❌ Las contraseñas no coinciden"
      }));
      setIsSubmitting(false);
      return;
    }

    // Validar resto de campos
    if (!validateForm()) {
      setIsSubmitting(false);
      return;
    }

    const nombreCapitalizado = capitalize(formData.nombre);
    const apellidoCapitalizado = capitalize(formData.apellido);

    try {
      const res = await fetch("http://localhost:4000/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreCapitalizado,
          apellido: apellidoCapitalizado,
          correo: formData.correo,
          documento: formData.documento.replace(/\D/g, ''), // Solo números
          contrasena: formData.contrasena,
          id_rol: formData.id_rol,
          localidad: formData.id_rol === 3 ? formData.localidad : "",
          direccion: formData.id_rol === 3 ? formData.direccion : "",
          telefono: formData.id_rol === 3 ? formData.telefono : "",
          correo_jac: formData.id_rol === 3 ? formData.correo_jac : "",
          nombre_jac: formData.id_rol === 3 ? formData.nombre_jac : ""
        }),
      });

      if (res.ok) {
        await res.json();
        alert("✅ Registro exitoso. ¡Te hemos enviado un correo de confirmación!");
        goLogin();
      } else {
        const errorData = await res.json();
        alert("❌ Error: " + (errorData.error || "No se pudo registrar"));
      }
    } catch (error) {
      alert("❌ Error al conectar con el servidor");
      console.error("Error fetch registro:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmarMayorEdad = () => {
    setFormData(prev => ({ ...prev, mayorEdad: true }));
    setShowAgeModal(false);
  };

  const rechazarMayorEdad = () => {
    setFormData(prev => ({ ...prev, mayorEdad: false, documento: "" }));
    setShowAgeModal(false);
  };

  const cerrarJacWarning = () => {
    setShowJacWarning(false);
  };

  return (
    <div className="register-container">
      {/* Modal de verificación de edad */}
      {showAgeModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>🔞 Verificación de Edad</h3>
            <p>Para registrarte en UrbanFix debes ser mayor de edad (18 años o más).</p>
            <p>¿Confirmas que eres mayor de edad?</p>
            <div className="modal-buttons">
              <button className="btn-confirm" onClick={confirmarMayorEdad}>
                Sí, soy mayor de edad
              </button>
              <button className="btn-cancel" onClick={rechazarMayorEdad}>
                No soy mayor de edad
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Advertencia JAC */}
      {showJacWarning && (
        <div className="modal-overlay">
          <div className="modal-content jac-warning">
            <h3>🏢 Registro para Juntas de Acción Comunal</h3>
            <p>⚠️ <strong>Importante:</strong> Esta opción es exclusiva para <strong>Juntas de Acción Comunal</strong> legalmente constituidas.</p>
            <p>Si no eres representante de una JAC, por favor selecciona "Ciudadano".</p>
            <div className="modal-buttons">
              <button className="btn-confirm" onClick={cerrarJacWarning}>
                Entendido, continuar
              </button>
              <button 
                className="btn-cancel" 
                onClick={() => {
                  setFormData(prev => ({ ...prev, id_rol: 2 }));
                  setShowJacWarning(false);
                }}
              >
                Cambiar a Ciudadano
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="navbar">
        <div 
          className="theme-toggle" 
          onClick={() => document.body.classList.toggle("light-mode")}
          title="Cambiar tema"
        >
          {document.body.classList.contains("light-mode") ? "🌙" : "☀️"}
        </div>
        <div className="logo">
          <span>UrbanFix</span>
        </div>
        <ul className="nav-links">
          <li>
            <button onClick={() => (window.location.href = "/")}>Inicio</button>
          </li>
          <li>
            <button onClick={goLogin}>Iniciar sesión</button>
          </li>
        </ul>
        <div
          className="hamburger"
          onClick={() => {
            document.querySelector(".nav-links").classList.toggle("open");
            document.querySelector(".hamburger").classList.toggle("active");
          }}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>
      </nav>

      <div className="register-card full-screen">
        <h2>Crear Cuenta</h2>
        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="input-group">
            <input
              type="text"
              name="nombre"
              placeholder="Nombre"
              value={formData.nombre}
              onChange={handleChange}
              autoComplete="off"
            />
            {errors.nombre && <span className="error-text">{errors.nombre}</span>}
          </div>

          <div className="input-group">
            <input
              type="text"
              name="apellido"
              placeholder="Apellido"
              value={formData.apellido}
              onChange={handleChange}
              autoComplete="off"
            />
            {errors.apellido && <span className="error-text">{errors.apellido}</span>}
          </div>

          <div className="input-group">
            <input
              type="email"
              name="correo"
              placeholder="Correo electrónico (ej: usuario@gmail.com)"
              value={formData.correo}
              onChange={handleChange}
              autoComplete="off"
            />
            {errors.correo && <span className="error-text">{errors.correo}</span>}
          </div>

          <div className="input-group">
            <input
              type="text"
              name="documento"
              placeholder="Documento (6-20 dígitos) - C.C., Cédula, DNI, etc."
              value={formData.documento}
              onChange={handleChange}
              autoComplete="off"
            />
            {errors.documento && <span className="error-text">{errors.documento}</span>}
          </div>

          <div className="input-group rol-select">
            <label>Registrarse como:</label>
            <div className="rol-buttons">
              <button
                type="button"
                className={formData.id_rol === 2 ? "active" : ""}
                onClick={() => handleRolChange(2)}
              >
                Ciudadano
              </button>
              <button
                type="button"
                className={formData.id_rol === 3 ? "active" : ""}
                onClick={() => handleRolChange(3)}
              >
                Juntas de Acción Comunal
              </button>
            </div>
            <div
              className={`rol-efecto ${formData.id_rol === 2 ? "ciudadano" : "jac"} ${
                rolAnim ? "active" : ""
              }`}
            >
              {formData.id_rol === 2 ? "C" : "J"}
            </div>
          </div>

          {formData.id_rol === 3 && (
            <>
              <div className="jac-info">
                <p>🏢 <strong>Registro para Juntas de Acción Comunal</strong></p>
                <p>Complete la información de su organización:</p>
              </div>
              <div className="input-group">
                <input
                  type="text"
                  name="nombre_jac"
                  placeholder="Nombre de la JAC"
                  value={formData.nombre_jac}
                  onChange={handleChange}
                  autoComplete="off"
                />
                {errors.nombre_jac && (
                  <span className="error-text">{errors.nombre_jac}</span>
                )}
              </div>
              <div className="input-group">
                <input
                  type="text"
                  name="localidad"
                  placeholder="Localidad"
                  value={formData.localidad}
                  onChange={handleChange}
                  autoComplete="off"
                />
                {errors.localidad && (
                  <span className="error-text">{errors.localidad}</span>
                )}
              </div>
              <div className="input-group">
                <input
                  type="text"
                  name="direccion"
                  placeholder="Dirección"
                  value={formData.direccion}
                  onChange={handleChange}
                  autoComplete="off"
                />
                {errors.direccion && (
                  <span className="error-text">{errors.direccion}</span>
                )}
              </div>
              <div className="input-group">
                <input
                  type="text"
                  name="telefono"
                  placeholder="Teléfono"
                  value={formData.telefono}
                  onChange={handleChange}
                  autoComplete="off"
                />
                {errors.telefono && (
                  <span className="error-text">{errors.telefono}</span>
                )}
              </div>
              <div className="input-group">
                <input
                  type="email"
                  name="correo_jac"
                  placeholder="Correo JAC"
                  value={formData.correo_jac}
                  onChange={handleChange}
                  autoComplete="off"
                />
                {errors.correo_jac && (
                  <span className="error-text">{errors.correo_jac}</span>
                )}
              </div>
            </>
          )}

          <div className="input-group password-group">
            <input
              type={showPassword ? "text" : "password"}
              name="contrasena"
              placeholder="Contraseña (mínimo 6 caracteres)"
              value={formData.contrasena}
              onChange={handleChange}
              autoComplete="new-password"
            />
            <span
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "🙈" : "👁️"}
            </span>
            {errors.contrasena && (
              <span className="error-text">{errors.contrasena}</span>
            )}
          </div>

          <div className="input-group password-group">
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmContrasena"
              placeholder="Confirmar contraseña"
              value={formData.confirmContrasena}
              onChange={handleChange}
              autoComplete="new-password"
            />
            <span
              className="password-toggle"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? "🙈" : "👁️"}
            </span>
            {errors.confirmContrasena && (
              <span className="error-text">{errors.confirmContrasena}</span>
            )}
          </div>

          {/* Checkbox de confirmación de mayoría de edad */}
          <div className="input-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="mayorEdad"
                checked={formData.mayorEdad}
                onChange={handleChange}
              />
              <span className="checkmark"></span>
              Confirmo que soy mayor de edad (18 años o más)
            </label>
            {errors.mayorEdad && (
              <span className="error-text age-error">{errors.mayorEdad}</span>
            )}
          </div>

          <button
            type="submit"
            className="register-button"
            disabled={isSubmitting || !formData.mayorEdad}
          >
            {isSubmitting ? "Registrando..." : "Registrarse"}
          </button>

          <p className="login-text">
            ¿Ya tienes cuenta? <span onClick={goLogin}>Iniciar sesión</span>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;