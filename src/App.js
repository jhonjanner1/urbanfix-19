import React, { useState, useEffect } from "react";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Report from "./pages/Report";
import Perfil from "./pages/Perfil";
import Admin from "./pages/Admin"; 
import Jac from "./pages/Jac"; 
import logoUrban from "./assets/images/logoUrban.png";

function App() {
  const [page, setPage] = useState("home");
  const [userLoggedIn, setUserLoggedIn] = useState(null);

  // 🔹 Revisar si ya hay sesión guardada al cargar
  useEffect(() => {
    const storedUser = localStorage.getItem("usuario");
    if (storedUser) {
      const usuario = JSON.parse(storedUser);
      setUserLoggedIn(usuario);

      if (usuario.id_rol === 1) setPage("admin");
      else if (usuario.id_rol === 2) setPage("report");
      else if (usuario.id_rol === 3) setPage("jac");
    }
  }, []);

  // 🔹 Cambiar favicon y título dinámicamente
  useEffect(() => {
    const link = document.querySelector("link[rel*='icon']") || document.createElement("link");
    link.type = "image/png";
    link.rel = "icon";
    link.href = logoUrban;
    document.getElementsByTagName("head")[0].appendChild(link);

    let pageTitle = "UrbanFix";
    switch (page) {
      case "home": pageTitle = "UrbanFix | Inicio"; break;
      case "login": pageTitle = "UrbanFix | Iniciar Sesión"; break;
      case "register": pageTitle = "UrbanFix | Registro"; break;
      case "report": pageTitle = "UrbanFix | Reportes"; break;
      case "perfil": pageTitle = "UrbanFix | Perfil"; break;
      case "admin": pageTitle = "UrbanFix | Admin"; break;
      case "jac": pageTitle = "UrbanFix | JAC"; break;
      default: pageTitle = "UrbanFix";
    }
    document.title = pageTitle;
  }, [page]);

  // 🔹 Normaliza usuario y redirige según rol
  const handleNavigate = (newPage, params) => {
    if (params?.user) {
      const normalizedUser = {
        id: params.user.id,
        name: params.user.name || params.user.nombre || "Usuario",
        apellido: params.user.apellido || "",
        correo: params.user.correo || "",
        id_rol: params.user.id_rol || 0,
        avatar: params.user.avatar || null,
        zone: params.user.zone || "Bogotá - Suba",
      };
      setUserLoggedIn(normalizedUser);
      localStorage.setItem("usuario", JSON.stringify(normalizedUser));

      if (normalizedUser.id_rol === 1) return setPage("admin");
      if (normalizedUser.id_rol === 2) return setPage("report");
      if (normalizedUser.id_rol === 3) return setPage("jac");
    }
    setPage(newPage);
  };

  // 🔹 Cerrar sesión
  const handleLogout = () => {
    localStorage.removeItem("usuario");
    setUserLoggedIn(null);
    setPage("home");
  };

  return (
    <div>
      {page === "home" && (
        <Home
          goLogin={() => setPage("login")}
          goRegister={() => setPage("register")}
          goReport={() => setPage("report")}
        />
      )}

      {page === "login" && (
        <Login onNavigate={(p, params) => handleNavigate(p, params)} />
      )}

      {page === "register" && <Register goLogin={() => setPage("login")} />}

      {page === "report" && (
        <Report
          goHome={handleLogout}
          goPerfil={() => setPage("perfil")}
          user={
            userLoggedIn || {
              id: 0,
              name: "Invitado",
              apellido: "",
              correo: "",
              id_rol: 2,
              avatar: null,
              zone: "Bogotá - Suba",
            }
          }
        />
      )}

      {page === "perfil" && (
        <Perfil
          user={
            userLoggedIn || {
              id: 0,
              name: "Invitado",
              apellido: "",
              correo: "",
              id_rol: 2,
              avatar: null,
              zone: "Bogotá - Suba",
            }
          }
          onUpdateUser={(updatedUser) => setUserLoggedIn(updatedUser)}
          goBack={() => setPage("report")}
        />
      )}

      {page === "admin" && (
        <Admin goHome={handleLogout} user={userLoggedIn} />
      )}

      {page === "jac" && (
        <Jac goHome={handleLogout} goReportes={() => setPage("report")} user={userLoggedIn} />
      )}
    </div>
  );
}

export default App;
