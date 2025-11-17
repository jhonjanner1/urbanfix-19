import React, { useState, useRef, useEffect } from "react";
import "./Login.css";
import facebookGif from "../assets/images/facebook.gif";
import googleGif from "../assets/images/googleGif.gif";
import { auth, provider, signInWithPopup } from "./firebaseConfig";
function Login({ onNavigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [darkMode, setDarkMode] = useState(true);
  const [showTooltip, setShowTooltip] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const [showRecover, setShowRecover] = useState(false);
  const [recoverEmail, setRecoverEmail] = useState("");
  const [recoverMessage, setRecoverMessage] = useState("");
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [code, setCode] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [timer, setTimer] = useState(120);
  const [canResend, setCanResend] = useState(false);
  const [showNewPasswordInput, setShowNewPasswordInput] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const cardRef = useRef(null);
  const formRef = useRef(null);
  const timerRef = useRef(null);

  // Revisar si hay usuario logueado
  useEffect(() => {
    const storedUser = localStorage.getItem("usuario");
    if (storedUser) {
      const usuario = JSON.parse(storedUser);
      if (usuario.id_rol === 1) onNavigate("admin", { user: usuario });
      else if (usuario.id_rol === 2) onNavigate("home", { user: usuario });
      else if (usuario.id_rol === 3) onNavigate("jac", { user: usuario });
    }
  }, [onNavigate]);

  // Cerrar menú hamburguesa al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMenuOpen && !event.target.closest('.nav-links') && !event.target.closest('.hamburger-menu')) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isMenuOpen]);

  // Validación en tiempo real del email
  useEffect(() => {
    if (email && !/\S+@\S+\.\S+/.test(email)) {
      setErrors(prev => ({...prev, email: "❌ Formato de email inválido"}));
    } else {
      setErrors(prev => ({...prev, email: ""}));
    }
  }, [email]);

  // Validación de fortaleza de contraseña
  useEffect(() => {
    if (password) {
      let strength = 0;
      if (password.length >= 6) strength += 25;
      if (password.length >= 8) strength += 25;
      if (/[A-Z]/.test(password)) strength += 25;
      if (/[0-9]/.test(password)) strength += 25;
      setPasswordStrength(strength);
    } else {
      setPasswordStrength(0);
    }
  }, [password]);

  // Estado de conexión
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Cargar email guardado si existe
  useEffect(() => {
    const savedEmail = localStorage.getItem("userEmail");
    const remember = localStorage.getItem("rememberMe");
    if (savedEmail && remember === "true") {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  // Temporizador
  useEffect(() => {
    if (!showCodeInput) return;
    if (timer <= 0) {
      setCanResend(true);
      return;
    }
    timerRef.current = setTimeout(() => setTimer(timer - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [timer, showCodeInput]);

  // Validación login
  const validateForm = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = "❌ El campo es obligatorio";
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "❌ Formato de correo no válido";
    if (!password.trim()) newErrors.password = "❌ La contraseña es requerida";
    else if (password.length < 6) newErrors.password = "❌ Debe tener al menos 6 caracteres";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit login
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const res = await fetch("http://localhost:4000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo: email, contrasena: password }),
      });
      const data = await res.json();

      if (res.ok) {
        setFailedAttempts(0);
        localStorage.setItem("usuario", JSON.stringify(data));
        
        // Guardar preferencias si "Recordarme" está activado
        if (rememberMe) {
          localStorage.setItem("rememberMe", "true");
          localStorage.setItem("userEmail", email);
        }
        
        alert("¡Bienvenido!");
        if (data.id_rol === 1) onNavigate("admin", { user: data });
        else if (data.id_rol === 2) onNavigate("home", { user: data });
        else onNavigate("jac", { user: data });
      } else {
        const newAttempts = failedAttempts + 1;
        setFailedAttempts(newAttempts);
        setErrors({
          submit: `❌ Contraseña incorrecta. ${3 - newAttempts} intentos restantes.`,
        });
        
        // Efecto de shake en el formulario
        if (cardRef.current) {
          cardRef.current.classList.add('shake');
          setTimeout(() => cardRef.current.classList.remove('shake'), 500);
        }
      }
    } catch (error) {
      console.error(error);
      setErrors({ submit: "❌ Error al conectar con el servidor" });
    } finally {
      setIsLoading(false);
    }
  };

  // Enviar código
  const handleRecoverPassword = async (e) => {
    e.preventDefault();
    setRecoverMessage("");
    if (!recoverEmail.trim()) {
      setRecoverMessage("❌ Por favor ingresa tu correo.");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo: recoverEmail }),
      });
      const data = await res.json();
      if (data.error) setRecoverMessage(`❌ Error: ${data.error}`);
      else {
        setRecoverMessage("✅ Se ha enviado un correo con tu código de recuperación.");
        setShowCodeInput(true);
        setTimer(120);
        setCanResend(false);
      }
    } catch {
      setRecoverMessage("❌ Error al conectar con el servidor");
    }
  };

  // Verificar código
  const handleVerifyCode = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:4000/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo: recoverEmail, code }),
      });
      const data = await res.json();
      if (data.error) setRecoverMessage(`❌ Error: ${data.error}`);
      else {
        setRecoverMessage("✅ Código verificado correctamente.");
        setShowNewPassword(true);
        setShowNewPasswordInput(true);
      }
    } catch {
      setRecoverMessage("❌ Error al conectar con el servidor");
    }
  };

  // Cambiar contraseña (sin pedir la actual)
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6)
      return setRecoverMessage("❌ La contraseña debe tener al menos 6 caracteres");
    if (newPassword !== confirmPassword)
      return setRecoverMessage("❌ Las contraseñas no coinciden");

    try {
      const res = await fetch("http://localhost:4000/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo: recoverEmail, newPassword }),
      });
      const data = await res.json();
      if (data.error) setRecoverMessage(`❌ Error: ${data.error}`);
      else {
        setRecoverMessage("✅ ¡Contraseña cambiada con éxito! Ya puedes iniciar sesión.");
        setTimeout(() => {
          setShowRecover(false);
          setShowCodeInput(false);
          setShowNewPassword(false);
          setShowNewPasswordInput(false);
          setNewPassword("");
          setConfirmPassword("");
          setCode("");
          setRecoverEmail("");
        }, 2000);
      }
    } catch {
      setRecoverMessage("❌ Error al conectar con el servidor");
    }
  };

  // Resetear todo cuando se cierre recuperación
  const handleBackToLogin = () => {
    setShowRecover(false);
    setShowCodeInput(false);
    setShowNewPassword(false);
    setShowNewPasswordInput(false);
    setRecoverEmail("");
    setCode("");
    setNewPassword("");
    setConfirmPassword("");
    setRecoverMessage("");
  };

  // Toggle tema oscuro/claro
  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle('light-theme');
  };

  // Login con redes sociales (simulado)
  const handleSocialLogin = async (providerName) => {
    if (providerName === "Google") {
      try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;

        // Guarda al usuario en localStorage
        localStorage.setItem("usuario", JSON.stringify({
          nombre: user.displayName,
          correo: user.email,
          foto: user.photoURL,
          id_rol: 2 // Por defecto, usuario normal
        }));

        alert(`Bienvenido ${user.displayName} 😄`);
        onNavigate("report", { user });
      } catch (error) {
        console.error(error);
        alert("Error al iniciar con Google");
      }
    } else {
      alert(`Login con ${providerName} aún no está configurado`);
    }
  };

  return (
    <div className="login-container">
      {/* Indicador de conexión */}
      <div className={`connection-status ${isOnline ? 'online' : 'offline'}`}>
        {isOnline ? '🟢 En línea' : '🔴 Sin conexión'}
      </div>

      {/* Toggle de tema */}
      <button className="theme-toggle" onClick={toggleTheme}>
        {darkMode ? '☀️' : '🌙'}
      </button>

      <nav className="navbar">
        <div className="logo">
          <span>UrbanFix</span>
        </div>
        
        {/* Botón hamburguesa */}
        <button 
          className={`hamburger-menu ${isMenuOpen ? 'open' : ''}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Menú de navegación */}
        <div className={`nav-links ${isMenuOpen ? 'open' : ''}`}>
          <button onClick={() => { 
            window.location.href = "/";
            setIsMenuOpen(false);
          }}>
            Inicio
          </button>
          <button onClick={() => { 
            onNavigate("register");
            setIsMenuOpen(false);
          }}>
            Registrarse
          </button>
        </div>
      </nav>

      <div className="login-card" ref={cardRef}>
        {!showRecover ? (
          // FORMULARIO DE LOGIN NORMAL
          <div className="login-section">
            <h2>Iniciar Sesión</h2>
            <p className="login-subtitle">Ingresa a tu cuenta de UrbanFix</p>
            
            <form onSubmit={handleSubmit} ref={formRef} autoComplete="off">
              <div className="input-group">
                <input 
                  type="email" 
                  placeholder="Correo electrónico" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)}
                  className={errors.email ? 'error' : ''}
                />
                {errors.email && <span className="error-text">{errors.email}</span>}
              </div>
              
              <div className="input-group password-group">
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="Contraseña" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)}
                  className={errors.password ? 'error' : ''}
                  onFocus={() => setShowTooltip(true)}
                  onBlur={() => setShowTooltip(false)}
                />
                <span 
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "🙈" : "👁️"}
                </span>
                {showTooltip && (
                  <div className="tooltip">
                    🔐 La contraseña debe tener al menos 6 caracteres
                  </div>
                )}
                {password && (
                  <div className="password-strength">
                    <div 
                      className={`strength-bar ${
                        passwordStrength <= 25 ? 'strength-weak' :
                        passwordStrength <= 50 ? 'strength-medium' : 'strength-strong'
                      }`}
                    ></div>
                  </div>
                )}
                {errors.password && <span className="error-text">{errors.password}</span>}
              </div>

              {/* Recordarme */}
              <div className="remember-me">
                <label>
                  <input 
                    type="checkbox" 
                    checked={rememberMe} 
                    onChange={() => setRememberMe(!rememberMe)} 
                  />
                  💾 Recordar mi sesión
                </label>
              </div>
              
              {errors.submit && <div className="error-message">{errors.submit}</div>}
              
              <button type="submit" className="login-button" disabled={isLoading}>
                {isLoading ? (
                  <span className="loading-dots">🔄 Iniciando sesión</span>
                ) : (
                  "🚀 Ingresar"
                )}
              </button>
            </form>

            {/* Login con redes sociales */}
            <div className="social-login">
              <div className="divider">
                <span>O ingresa con</span>
              </div>
              <div className="social-buttons">
                <button 
                  className="social-btn google" 
                  onClick={() => handleSocialLogin('Google')}
                >
                  <img src={googleGif} alt="Google" className="social-icon" />
                  
                </button>
                <button 
                  className="social-btn facebook" 
                  onClick={() => handleSocialLogin('Facebook')}
                >
                  <img src={facebookGif} alt="Facebook" className="social-icon" />
                  
                </button>
              </div>
            </div>

            <div className="login-links">
              <button 
                type="button" 
                className="forgot-password-link" 
                onClick={() => setShowRecover(true)}
              >
                ¿Olvidaste tu contraseña?
              </button>
              
              <div className="register-prompt">
                <span>¿No tienes cuenta? </span>
                <button 
                  type="button" 
                  className="register-link" 
                  onClick={() => onNavigate("register")}
                >
                  Regístrate aquí
                </button>
              </div>
            </div>
          </div>
        ) : (
          // SECCIÓN DE RECUPERACIÓN DE CONTRASEÑA
          <div className="recover-section">
            <h2>Recuperar Contraseña</h2>
            
            {!showCodeInput && !showNewPasswordInput ? (
              // PASO 1: SOLICITAR CORREO
              <div className="recover-step">
                <p className="recover-instructions">
                  Ingresa tu correo electrónico y te enviaremos un código de verificación.
                </p>
                <form onSubmit={handleRecoverPassword}>
                  <div className="input-group">
                    <input 
                      type="email" 
                      placeholder="Tu correo electrónico" 
                      value={recoverEmail} 
                      onChange={(e) => setRecoverEmail(e.target.value)}
                    />
                  </div>
                  {recoverMessage && (
                    <div className={`recover-message ${recoverMessage.includes('❌') ? 'error' : 'success'}`}>
                      {recoverMessage}
                    </div>
                  )}
                  <button type="submit" className="login-button">
                    📧 Enviar código de recuperación
                  </button>
                </form>
              </div>
            ) : showCodeInput && !showNewPasswordInput ? (
              // PASO 2: INGRESAR CÓDIGO
              <div className="recover-step">
                <p className="recover-instructions">
                  Ingresa el código de 6 dígitos que te enviamos a tu correo.
                </p>
                <form onSubmit={handleVerifyCode}>
                  <div className="input-group">
                    <input 
                      type="text" 
                      placeholder="Código de 6 dígitos" 
                      value={code} 
                      onChange={(e) => setCode(e.target.value)}
                      maxLength="6"
                    />
                  </div>
                  <div className="timer-section">
                    <div className="timer">
                      ⏱️ Tiempo restante: {Math.floor(timer / 60)}:{("0" + (timer % 60)).slice(-2)}
                    </div>
                    {canResend && (
                      <button type="button" className="resend-button" onClick={handleRecoverPassword}>
                        🔄 Reenviar código
                      </button>
                    )}
                  </div>
                  {recoverMessage && (
                    <div className={`recover-message ${recoverMessage.includes('❌') ? 'error' : 'success'}`}>
                      {recoverMessage}
                    </div>
                  )}
                  <button type="submit" className="login-button">
                    ✅ Verificar código
                  </button>
                </form>
              </div>
            ) : (
              // PASO 3: NUEVA CONTRASEÑA
              <div className="recover-step">
                <p className="recover-instructions">
                  Crea tu nueva contraseña. Debe tener al menos 6 caracteres.
                </p>
                <form onSubmit={handleChangePassword}>
                  <div className="input-group password-group">
                    <input 
                      type="password" 
                      placeholder="Nueva contraseña" 
                      value={newPassword} 
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                  <div className="input-group password-group">
                    <input 
                      type="password" 
                      placeholder="Confirmar nueva contraseña" 
                      value={confirmPassword} 
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                  {recoverMessage && (
                    <div className={`recover-message ${recoverMessage.includes('❌') ? 'error' : 'success'}`}>
                      {recoverMessage}
                    </div>
                  )}
                  <button type="submit" className="login-button">
                    🔐 Cambiar contraseña
                  </button>
                </form>
              </div>
            )}

            <div className="recover-links">
              <button 
                type="button" 
                className="back-to-login" 
                onClick={handleBackToLogin}
              >
                ← Volver al inicio de sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Login;