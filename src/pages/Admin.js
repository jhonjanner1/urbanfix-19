// 📁 src/pages/Admin.js
import React, { useState, useEffect } from "react";
import "./Admin.css";
import UserManagement from "../components/UserManagement";

function Admin({ goHome }) {
  // 📦 Estados principales
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminName, setAdminName] = useState("Administrador");
  const [activeSection, setActiveSection] = useState("panel");
  const [reportes, setReportes] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    resueltos: 0,
    pendientes: 0,
    usuarios: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterEstado, setFilterEstado] = useState("todos");
  const [debugInfo, setDebugInfo] = useState("");

  // 🧠 Cargar datos al iniciar
  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  // 📥 Función principal de carga de datos - MEJORADA
  const cargarDatosIniciales = async () => {
    try {
      setLoading(true);
      setDebugInfo("Iniciando carga de datos...");

      // 🧍 Obtener admin desde localStorage
      const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
      if (usuario.nombre) {
        setAdminName(`${usuario.nombre} ${usuario.apellido || ""}`.trim());
      }

      // 📊 Obtener reportes
      setDebugInfo("Solicitando reportes...");
      const reportesRes = await fetch("http://localhost:4000/reportes");
      const reportesData = await reportesRes.json();
      
      console.log("📋 Respuesta de reportes:", reportesData);

      if (reportesData.success) {
        setReportes(reportesData.data);
        setDebugInfo(`Reportes cargados: ${reportesData.data.length}`);

        // 👥 Intentar múltiples endpoints para usuarios
        let usuariosCount = await obtenerConteoUsuarios();
        
        calcularEstadisticas(reportesData.data, usuariosCount);
      } else {
        setDebugInfo("Error en respuesta de reportes");
      }
    } catch (err) {
      console.error("❌ Error cargando datos:", err);
      setDebugInfo(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 🔄 Función para obtener conteo de usuarios - NUEVA
  const obtenerConteoUsuarios = async () => {
    const endpoints = [
      "http://localhost:4000/auth/users",
      "http://localhost:4000/usuarios",
      "http://localhost:4000/users",
      "http://localhost:4000/auth/users/count",
      "http://localhost:4000/usuarios/count"
    ];

    for (const endpoint of endpoints) {
      try {
        setDebugInfo(`Probando endpoint: ${endpoint}`);
        console.log(`🔄 Probando endpoint: ${endpoint}`);
        
        const res = await fetch(endpoint);
        
        if (!res.ok) {
          console.log(`❌ Endpoint ${endpoint} no disponible: ${res.status}`);
          continue;
        }

        const data = await res.json();
        console.log(`✅ Respuesta de ${endpoint}:`, data);

        let count = extraerConteoUsuarios(data);
        
        if (count > 0) {
          setDebugInfo(`✅ Usuarios encontrados: ${count} en ${endpoint}`);
          console.log(`🎯 CONTEO OBTENIDO: ${count} usuarios`);
          return count;
        }
      } catch (err) {
        console.log(`❌ Error en endpoint ${endpoint}:`, err.message);
      }
    }

    // 🔍 Si ningún endpoint funciona, intentar con datos de localStorage
    setDebugInfo("⚠️ Probando datos locales...");
    const usuariosLocales = Object.keys(localStorage)
      .filter(key => key.includes('usuario') || key.includes('user'))
      .map(key => {
        try {
          return JSON.parse(localStorage.getItem(key));
        } catch {
          return null;
        }
      })
      .filter(user => user && user.id);

    if (usuariosLocales.length > 0) {
      console.log("👥 Usuarios encontrados en localStorage:", usuariosLocales.length);
      return usuariosLocales.length;
    }

    setDebugInfo("❌ No se pudieron obtener usuarios");
    return 0;
  };

  // 🔍 Función para extraer conteo de diferentes estructuras - NUEVA
  const extraerConteoUsuarios = (data) => {
    if (!data) return 0;

    console.log("🔍 Analizando estructura de datos:", data);

    // Diferentes estructuras posibles
    if (data.success && data.data && Array.isArray(data.data)) {
      console.log("✅ Estructura: {success: true, data: [...]}");
      return data.data.length;
    }
    if (Array.isArray(data)) {
      console.log("✅ Estructura: Array directo");
      return data.length;
    }
    if (data.usuarios && Array.isArray(data.usuarios)) {
      console.log("✅ Estructura: {usuarios: [...]}");
      return data.usuarios.length;
    }
    if (data.users && Array.isArray(data.users)) {
      console.log("✅ Estructura: {users: [...]}");
      return data.users.length;
    }
    if (data.data && Array.isArray(data.data)) {
      console.log("✅ Estructura: {data: [...]}");
      return data.data.length;
    }
    if (data.count !== undefined && data.count !== null) {
      console.log("✅ Estructura: {count: number}");
      return data.count;
    }
    if (data.total !== undefined && data.total !== null) {
      console.log("✅ Estructura: {total: number}");
      return data.total;
    }
    if (data.totalUsers !== undefined && data.totalUsers !== null) {
      console.log("✅ Estructura: {totalUsers: number}");
      return data.totalUsers;
    }

    console.log("❌ Estructura no reconocida, keys:", Object.keys(data));
    return 0;
  };

  // 📈 Calcular estadísticas del dashboard
  const calcularEstadisticas = (reportesData, usuariosCount) => {
    const resueltos = reportesData.filter((r) => r.estado === "resuelto").length;
    const pendientes = reportesData.filter((r) => r.estado !== "resuelto").length;

    const nuevasStats = {
      total: reportesData.length,
      resueltos,
      pendientes,
      usuarios: usuariosCount,
    };

    console.log("📊 ESTADÍSTICAS FINALES:", nuevasStats);
    setStats(nuevasStats);
  };

  // 🔍 Filtros y búsqueda
  const reportesFiltrados = reportes.filter((r) => {
    const term = searchTerm.toLowerCase();
    const coincideBusqueda =
      r.titulo?.toLowerCase().includes(term) ||
      r.desc?.toLowerCase().includes(term) ||
      r.usuario?.toLowerCase().includes(term);

    const coincideEstado =
      filterEstado === "todos" || r.estado === filterEstado;

    return coincideBusqueda && coincideEstado;
  });

  // 🛠️ Actualizar estado del reporte
  const actualizarEstadoReporte = async (id, nuevoEstado) => {
    try {
      const res = await fetch(`http://localhost:4000/reportes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      const data = await res.json();
      if (data.success) {
        setReportes((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, estado: nuevoEstado } : r
          )
        );

        setStats((prev) => {
          const nuevos = reportes.map((r) =>
            r.id === id ? { ...r, estado: nuevoEstado } : r
          );
          const resueltos = nuevos.filter((r) => r.estado === "resuelto").length;
          const pendientes = nuevos.filter((r) => r.estado !== "resuelto").length;
          return {
            ...prev,
            resueltos,
            pendientes,
          };
        });
      } else {
        alert("❌ No se pudo actualizar el estado");
      }
    } catch (err) {
      console.error("❌ Error actualizando estado:", err);
      alert("Error al actualizar el estado del reporte");
    }
  };

  // 🗑️ Eliminar reporte
  const eliminarReporte = async (id) => {
    if (
      !window.confirm(
        "¿Seguro que deseas eliminar este reporte? Esta acción no se puede deshacer."
      )
    )
      return;

    try {
      const res = await fetch(`http://localhost:4000/reportes/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (data.success) {
        setReportes((prev) => prev.filter((r) => r.id !== id));
        cargarDatosIniciales();
        alert("Reporte eliminado correctamente");
      }
    } catch (err) {
      console.error("❌ Error eliminando reporte:", err);
      alert("Error al eliminar el reporte");
    }
  };

  // 📥 Exportar CSV
  const exportarReportes = () => {
    const headers = [
      "ID",
      "Título",
      "Descripción",
      "Estado",
      "Ubicación",
      "Usuario",
      "Fecha",
    ];
    const csvData = reportesFiltrados.map((r) => [
      r.id,
      `"${r.titulo}"`,
      `"${r.desc}"`,
      r.estado,
      `"${r.location}"`,
      r.usuario,
      r.fecha_creado || "N/A",
    ]);

    const csvContent = [headers, ...csvData].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reportes-urbanfix-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 🚪 Cerrar sesión
  const handleLogout = () => {
    if (window.confirm("¿Cerrar sesión?")) {
      localStorage.removeItem("usuario");
      localStorage.removeItem("token");
      goHome();
    }
  };

  // 🔄 Recargar datos manualmente
  const recargarDatos = () => {
    setDebugInfo("Recargando...");
    cargarDatosIniciales();
  };

  // 🎯 Función para probar endpoints manualmente - NUEVA
  const probarEndpointsManual = async () => {
    console.log("🎯 INICIANDO PRUEBA MANUAL DE ENDPOINTS");
    
    const testEndpoints = [
      "http://localhost:4000/auth/users",
      "http://localhost:4000/usuarios", 
      "http://localhost:4000/users",
      "http://localhost:4000/auth/users/count",
      "http://localhost:4000/usuarios/count",
      "http://localhost:4000/api/users",
      "http://localhost:4000/api/usuarios"
    ];

    for (const endpoint of testEndpoints) {
      try {
        console.log(`\n🔍 Probando: ${endpoint}`);
        const response = await fetch(endpoint);
        const data = await response.json();
        console.log(`✅ Respuesta de ${endpoint}:`, data);
        
        if (response.ok) {
          alert(`✅ Endpoint funcionando: ${endpoint}\nRespuesta: ${JSON.stringify(data).substring(0, 100)}...`);
          break;
        }
      } catch (error) {
        console.log(`❌ Error en ${endpoint}:`, error.message);
      }
    }
  };

  // ⏳ Loading Screen
  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner"></div>
        <p>Cargando dashboard...</p>
        <p className="debug-text">{debugInfo}</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      {/* 🔝 HEADER */}
      <header className="admin-header">
        <div className="header-left">
          <h1>🏢 UrbanFix Dashboard</h1>
          <span className="admin-role">Panel de Administración</span>
        </div>
        <div className="perfil">
          <span>👤 {adminName}</span>
          <div className="profile-badge">Admin</div>
          <button className="btn-reload" onClick={recargarDatos} title="Recargar datos">
            🔄
          </button>
          
          <button className="menu-btn" onClick={() => setMenuOpen(true)}>
            ☰
          </button>
        </div>
      </header>

      {/* 📋 SIDEBAR */}
      <aside className={`sidebar ${menuOpen ? "active" : ""}`}>
        <div className="sidebar-header">
          <h3>Menú</h3>
          <span className="close-btn" onClick={() => setMenuOpen(false)}>
            ×
          </span>
        </div>

        <button
          className={`sidebar-btn ${activeSection === "panel" ? "active" : ""}`}
          onClick={() => {
            setActiveSection("panel");
            setMenuOpen(false);
          }}
        >
          📊 Panel de Control
        </button>

        <button
          className={`sidebar-btn ${activeSection === "reportes" ? "active" : ""}`}
          onClick={() => {
            setActiveSection("reportes");
            setMenuOpen(false);
          }}
        >
          📋 Gestión de Reportes
        </button>

        <button
          className={`sidebar-btn ${activeSection === "usuarios" ? "active" : ""}`}
          onClick={() => {
            setActiveSection("usuarios");
            setMenuOpen(false);
          }}
        >
          👥 Gestión de Usuarios
        </button>

        <div className="sidebar-footer">
          <button className="sidebar-btn secondary" onClick={goHome}>
            🏠 Volver al inicio
          </button>
          <button className="sidebar-btn logout" onClick={handleLogout}>
            🚪 Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Fondo oscuro cuando el menú está abierto */}
      <div
        className={`overlay ${menuOpen ? "active" : ""}`}
        onClick={() => setMenuOpen(false)}
      ></div>

      {/* 🧩 CONTENIDO PRINCIPAL */}
      <main className="contenido">
        {/* 📊 PANEL DE CONTROL */}
        {activeSection === "panel" && (
          <div className="panel-section">
            <div className="section-header">
              <h2>📊 Panel de Control</h2>
              <div className="header-actions">
                
                <button className="btn-reload" onClick={recargarDatos}>
                  🔄 Actualizar
                </button>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card primary">
                <h3>Reportes Totales</h3>
                <p className="stat-number">{stats.total}</p>
                <span className="stat-trend">Todos los reportes</span>
              </div>
              <div className="stat-card success">
                <h3>Reportes Resueltos</h3>
                <p className="stat-number">{stats.resueltos}</p>
                <span className="stat-trend">
                  {stats.total > 0 ? Math.round((stats.resueltos / stats.total) * 100) : 0}% de efectividad
                </span>
              </div>
              <div className="stat-card warning">
                <h3>Reportes Pendientes</h3>
                <p className="stat-number">{stats.pendientes}</p>
                <span className="stat-trend">Requieren atención</span>
              </div>
              <div className="stat-card info">
                <h3>Usuarios Registrados</h3>
                <p className="stat-number">{stats.usuarios}</p>
                <span className="stat-trend">Total de usuarios</span>
                {stats.usuarios === 0 && (
                  <button 
                    className="btn-fix" 
                    onClick={probarEndpointsManual}
                    style={{marginTop: '10px', fontSize: '12px', padding: '5px'}}
                  >
                    🔧 Solucionar
                  </button>
                )}
              </div>
            </div>

            {/* Información de debug */}
            <div className="debug-info">
              <strong>Debug Info:</strong> {debugInfo} | 
              Usuarios: {stats.usuarios} | 
              Reportes: {stats.total}
            </div>
          </div>
        )}

        {/* 🧾 GESTIÓN DE REPORTES */}
        {activeSection === "reportes" && (
          <div className="reportes-section">
            <div className="section-header">
              <h2>📋 Gestión de Reportes</h2>
              <div className="header-actions">
                <button className="btn-test" onClick={probarEndpointsManual}>
                  
                </button>
                <button className="btn-reload" onClick={recargarDatos}>
                  🔄
                </button>
                <button className="btn-export" onClick={exportarReportes}>
                  📥 Exportar CSV
                </button>
              </div>
            </div>

            <div className="filters-container">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="🔍 Buscar reportes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                value={filterEstado}
                onChange={(e) => setFilterEstado(e.target.value)}
                className="filter-select"
              >
                <option value="todos">Todos los estados</option>
                <option value="abierto">🕓 Pendiente</option>
                <option value="en_progreso">⚙️ En proceso</option>
                <option value="resuelto">✅ Resuelto</option>
                <option value="cancelado">❌ Cancelado</option>
              </select>
              <span className="results-count">
                {reportesFiltrados.length} reportes encontrados
              </span>
            </div>

            <div className="reportes-grid">
              {reportesFiltrados.length === 0 ? (
                <div className="no-results">
                  <p>No se encontraron reportes</p>
                  <button className="btn-reload" onClick={recargarDatos}>
                    🔄 Recargar datos
                  </button>
                </div>
              ) : (
                reportesFiltrados.map((r) => (
                  <div key={r.id} className="report-card">
                    <div className="report-header">
                      <h3>{r.titulo}</h3>
                      <span className={`status-badge ${r.estado}`}>
                        {r.estado}
                      </span>
                    </div>

                    <div className="report-body">
                      <p><strong>📝 Descripción:</strong> {r.desc}</p>
                      <p><strong>📍 Ubicación:</strong> {r.location}</p>
                      <p><strong>👤 Usuario:</strong> {r.usuario}</p>
                      <p><strong>📅 Fecha:</strong> {r.fecha_creado || "No especificada"}</p>
                      {r.img && (
                        <div className="report-image">
                          <img src={r.img} alt="Imagen del reporte" />
                        </div>
                      )}
                    </div>

                    <div className="report-actions">
                      <select
                        className="filter-select"
                        value={r.estado}
                        onChange={(e) =>
                          actualizarEstadoReporte(r.id, e.target.value)
                        }
                      >
                        <option value="abierto">🕓 Pendiente</option>
                        <option value="en_progreso">⚙️ En proceso</option>
                        <option value="resuelto">✅ Resuelto</option>
                        <option value="cancelado">❌ Cancelado</option>
                      </select>

                      <button
                        className="btn-eliminar"
                        onClick={() => eliminarReporte(r.id)}
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 👥 GESTIÓN DE USUARIOS */}
        {activeSection === "usuarios" && <UserManagement />}
      </main>
    </div>
  );
}

export default Admin;