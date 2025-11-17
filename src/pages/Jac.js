// src/pages/Jac.js
import React, { useState, useEffect } from "react";
import "./Jac.css";

function Jac({ goHome, goReportes, user }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportes, setReportes] = useState([]);
  const [jacName, setJacName] = useState(user?.name || "Junta");
  const [filtro, setFiltro] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [loading, setLoading] = useState(true);

  // ✅ Guardar datos de sesión al montar
  useEffect(() => {
    if (user?.name) {
      localStorage.setItem("jacName", user.name);
    }
    const nombreGuardado = localStorage.getItem("jacName");
    if (nombreGuardado) setJacName(nombreGuardado);
  }, [user]);

  // 🔹 Cargar reportes desde el backend
  useEffect(() => {
    setLoading(true);
    fetch("http://localhost:4000/reportes")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setReportes(data.data);
        } else {
          console.error("⚠️ Respuesta inesperada:", data);
        }
      })
      .catch((err) => console.error("❌ Error cargando reportes:", err))
      .finally(() => setLoading(false));
  }, []);

  // 🔹 Cambiar estado en el backend y frontend
  const cambiarEstado = (id, nuevoEstado) => {
    if (!window.confirm(`¿Seguro que deseas marcar como "${nuevoEstado}"?`))
      return;

    fetch(`http://localhost:4000/reportes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: nuevoEstado }),
    })
      .then((res) => res.json())
      .then(() => {
        setReportes((prev) =>
          prev.map((r) => (r.id === id ? { ...r, estado: nuevoEstado } : r))
        );
      })
      .catch((err) => console.error("❌ Error actualizando estado:", err));
  };

  // 🔹 Cerrar sesión
  const handleLogout = () => {
    localStorage.removeItem("jacName");
    localStorage.removeItem("currentPage");
    localStorage.removeItem("userLoggedIn");
    window.location.href = "/";
  };

  // 🔎 Filtro y búsqueda
  const reportesFiltrados = reportes.filter((r) => {
    const coincideBusqueda =
      r.titulo?.toLowerCase().includes(busqueda.toLowerCase()) ||
      r.desc?.toLowerCase().includes(busqueda.toLowerCase());
    const coincideEstado = filtro === "todos" || r.estado === filtro;
    return coincideBusqueda && coincideEstado;
  });

  // ⏳ Pantalla de carga
  if (loading) {
    return (
      <div className="jac-loading">
        <div className="spinner"></div>
        <p>Cargando reportes...</p>
      </div>
    );
  }

  return (
    <div className={`jac-page ${menuOpen ? "sidebar-open" : ""}`}>
      {/* HEADER */}
      <header className="site-header">
        <div className="header-left">
          <button
            className="menu-btn"
            aria-label="Abrir menú"
            onClick={() => setMenuOpen(true)}
          >
            ☰
          </button>
          <h1 className="brand">UrbanFix</h1>
        </div>

        <nav className="top-nav" aria-label="Navegación superior">
          <button className="nav-link" onClick={goHome}>
            Inicio
          </button>
          <button className="nav-link" onClick={goReportes}>
            Reportes
          </button>

          <div className="perfil">
            <img src="https://via.placeholder.com/40" alt="Perfil" />
            <span className="perfil-nombre">{jacName}</span>
          </div>
        </nav>
      </header>

      {/* SIDEBAR */}
      <aside
        className={`sidebar ${menuOpen ? "active" : ""}`}
        aria-hidden={!menuOpen}
      >
        <button
          className="close-btn"
          aria-label="Cerrar menú"
          onClick={() => setMenuOpen(false)}
        >
          ×
        </button>

        <nav className="sidebar-nav" aria-label="Menú lateral">
          <button className="sidebar-item" onClick={() => setMenuOpen(false)}>
            Perfil JAC
          </button>
          <button className="sidebar-item" onClick={() => setMenuOpen(false)}>
            Configuración
          </button>
          <button
            className="sidebar-item"
            onClick={() => {
              setMenuOpen(false);
              goReportes();
            }}
          >
            Ir a zona de reportes
          </button>
          <button
            className="sidebar-item"
            onClick={() => {
              setMenuOpen(false);
              goHome();
            }}
          >
            Volver al inicio
          </button>
          <button className="sidebar-item logout" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </nav>
      </aside>

      {/* OVERLAY */}
      <div
        className={`overlay ${menuOpen ? "active" : ""}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden={!menuOpen}
      />

      {/* MAIN */}
      <main className="contenido" role="main">
        <h2>📋 Reportes de la comunidad</h2>

        {/* FILTROS */}
        <div className="filtros">
          <input
            type="text"
            placeholder="🔍 Buscar reportes..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="filtro-select"
          >
            <option value="todos">Todos</option>
            <option value="pendiente">Pendientes</option>
            <option value="en_revision">En revisión</option>
            <option value="resuelto">Resueltos</option>
            <option value="cancelado">Cancelados</option>
          </select>
        </div>

        {/* CARDS */}
        <section className="cards-grid" aria-live="polite">
          {reportesFiltrados.length === 0 ? (
            <p>No hay reportes disponibles.</p>
          ) : (
            reportesFiltrados.map((rep) => (
              <article className="card" key={rep.id}>
                <h3>{rep.titulo || "Reporte sin título"}</h3>
                <p>
                  <strong>Descripción:</strong> {rep.desc}
                </p>
                <p>
                  <strong>Ubicación:</strong> {rep.location}
                </p>
                <p>
                  <strong>Usuario:</strong> {rep.usuario || "Anónimo"}
                </p>
                <p>
                  <strong>Tipo:</strong> {rep.severity}
                </p>

                {rep.img && (
                  <img
                    src={rep.img}
                    alt="Imagen del reporte"
                    className="reporte-imagen"
                  />
                )}

                <p>
                  <strong>Estado:</strong>{" "}
                  <span
                    className={`estado ${
                      rep.estado
                        ? rep.estado.replace(/\s/g, "").toLowerCase()
                        : "pendiente"
                    }`}
                  >
                    {rep.estado || "Pendiente"}
                  </span>
                </p>

                <div className="card-actions">
                  <select
                    className="estado-select"
                    value={rep.estado || "pendiente"}
                    onChange={(e) => cambiarEstado(rep.id, e.target.value)}
                  >
                    <option value="pendiente">🕓 Pendiente</option>
                    <option value="en_revision">🔍 En revisión</option>
                    <option value="resuelto">✅ Resuelto</option>
                    <option value="cancelado">❌ Cancelado</option>
                  </select>
                </div>
              </article>
            ))
          )}
        </section>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div>
          © {new Date().getFullYear()} UrbanFix - Junta de Acción Comunal
        </div>
        <nav className="footer-nav" aria-label="Navegación pie de página">
          <button className="footer-link" onClick={goHome}>
            Inicio
          </button>
          <button className="footer-link" onClick={goReportes}>
            Reportes
          </button>
          <button
            className="footer-link"
            onClick={() => (window.location.href = "/privacy")}
          >
            Privacidad
          </button>
        </nav>
      </footer>
    </div>
  );
}

export default Jac;
