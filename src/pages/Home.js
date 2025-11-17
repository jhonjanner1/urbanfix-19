import React, { useState, useEffect, useRef } from "react";
import "./Home.css";
import foto1 from "../assets/images/foto6.png";
import foto2 from "../assets/images/foto12.png";
import foto3 from "../assets/images/foto10.png";
import foto4 from "../assets/images/foto11.png";
import foto5 from "../assets/images/Alcantarilla tapada.jpg";
import foto6 from "../assets/images/Bache en Avenida Principal.jpg";
import foto7 from "../assets/images/Calle sin iluminación.jpg";
import foto8 from "../assets/images/Semáforo dañado.jpg";
import logoUrban from "../assets/images/logoUrban.png";
import NPC from "../components/NPC";
import herramienta from "../assets/images/herramienta.gif";
import brazzers from "../assets/audio/brazzers.mp3"; // 👈 Tu sonido

function Home({ goLogin, goRegister, goReport }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showGuestMsg, setShowGuestMsg] = useState(true);
  const [isLightTheme, setIsLightTheme] = useState(false);
  const audioRef = useRef(null); // 🎧 Referencia al audio

  const carouselImages = [foto1, foto2, foto3, foto4];

  const recentReports = [
    { id: 1, title: "Bache en Avenida Principal", status: "En proceso", location: "Chapinero", date: "15/09/2023", image: foto6 },
    { id: 2, title: "Alcantarilla tapada", status: "Resuelto", location: "Usaquén", date: "10/09/2023", image: foto5 },
    { id: 3, title: "Semáforo dañado", status: "Pendiente", location: "Teusaquillo", date: "12/09/2023", image: foto8 },
    { id: 4, title: "Calle sin iluminación", status: "En proceso", location: "Suba", date: "14/09/2023", image: foto7 }
  ];

  // 🎞 Carrusel automático
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === carouselImages.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(interval);
  }, [carouselImages.length]);

  const goToSlide = (index) => setCurrentSlide(index);
  const toggleMenu = () => setMenuOpen(!menuOpen);

  // 🌙 Alternar tema claro/oscuro
  const toggleTheme = () => {
    setIsLightTheme(!isLightTheme);
  };

  // 🎧 Reproducir sonido del logo
  const playLogoSound = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0; // Reinicia si ya se había reproducido
      audioRef.current.play(); // Reproduce el sonido
    }

    // ✨ Animación visual en el logo
    const logo = document.querySelector(".logo-img");
    if (logo) {
      logo.classList.add("playing");
      setTimeout(() => logo.classList.remove("playing"), 500);
    }
  };

  // ⬇️ Scroll suave a la sección de reportes
  const scrollToReports = () => {
    const reportsSection = document.querySelector('.recent-reports');
    if (reportsSection) {
      reportsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className={`home-page ${isLightTheme ? 'light-theme' : ''}`}>
      {/* 🎧 Audio oculto */}
      <audio ref={audioRef} src={brazzers} preload="auto" />

      {/* 🌞 BOTÓN TOGGLE TEMA */}
      <button
        className="theme-toggle"
        onClick={toggleTheme}
        title={isLightTheme ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
        aria-label={isLightTheme ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
      >
        {isLightTheme ? '🌙' : '☀️'}
      </button>

      {/* 👤 MENSAJE MODO INVITADO */}
      {showGuestMsg && (
        <div className="guest-msg">
          Estás en <span>modo invitado</span>
        </div>
      )}

      {/* 🔝 NAVBAR */}
      <nav className="navbar">
        <div className="logo" onClick={playLogoSound} style={{ cursor: "pointer" }}>
          <img src={logoUrban} alt="UrbanFix Logo" className="logo-img" />
          <img src={herramienta} alt="Herramienta animada" className="logo-gif" />
          <span className="logo-text">UrbanFix - Reporta tus baches</span>
        </div>
        <ul className={`nav-links ${menuOpen ? "open" : ""}`}>
          <li><button onClick={goLogin}>Iniciar Sesión</button></li>
          <li><button onClick={goRegister}>Registrarse</button></li>
        </ul>
        <div className={`hamburger ${menuOpen ? "active" : ""}`} onClick={toggleMenu}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </nav>

      {/* 🎠 CARRUSEL */}
      <section className="carousel-container">
        <div className="carousel-slides" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
          {carouselImages.map((img, index) => (
            <div key={index} className="carousel-slide">
              <img src={img} alt={`Slide ${index + 1}`} />
              <div className="carousel-overlay">
                <h2><span>UrbanFix</span></h2>
                <p>Reporta problemas urbanos y contribuye a mejorar Bogotá</p>
              </div>
            </div>
          ))}
        </div>

        <div className="carousel-indicators">
          {carouselImages.map((_, index) => (
            <button key={index} className={index === currentSlide ? "active" : ""} onClick={() => goToSlide(index)} />
          ))}
        </div>

        <div className="scroll-indicator" onClick={scrollToReports}>
          <div className="scroll-arrow"></div>
          <div className="scroll-text">Ver Reportes</div>
        </div>
      </section>

      {/* 🏙 CONTENIDO PRINCIPAL */}
      <main className="home-container">
        <section className="intro">
          <h1>¡Bienvenido a <span>UrbanFix</span>!</h1>
          <p>La plataforma para reportar y solucionar problemas urbanos en tu ciudad de manera rápida y efectiva.</p>
          <div className="btn-group">
            <button onClick={goRegister} className="primary-btn">Generar Reporte</button>
            <button
              onClick={showGuestMsg ? goRegister : goReport}
              className="secondary-btn"
            >
              Ver Reportes
            </button>
          </div>
        </section>
        <NPC goLogin={goLogin} goRegister={goRegister} />
      </main>

      {/* 📋 REPORTES RECIENTES */}
      <section className="recent-reports">
        <div className="section-header">
          <h2>Reportes <span>Recientes</span></h2>
        </div>
        <div className="reports-grid">
          {recentReports.map(r => (
            <div key={r.id} className="report-card">
              <img src={r.image} alt={r.title} className="report-image" />
              <div className={`report-status ${r.status.toLowerCase().replace(/\s/g, "-")}`}>{r.status}</div>
              <h3>{r.title}</h3>
              <div className="report-details">
                <p>{r.location}</p>
                <p>{r.date}</p>
              </div>
              <button className="view-report-btn" onClick={goRegister}>Ver detalles</button>
            </div>
          ))}
        </div>
      </section>

      {/* 👣 FOOTER */}
      <footer className="footer">
        <p>UrbanFix - Creado con 💛 en Bogotá</p>
      </footer>
    </div>
  );
}

export default Home;
