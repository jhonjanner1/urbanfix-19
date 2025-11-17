import React, { useState, useEffect, useRef } from "react";
import urbalingoImg from "../assets/images/cono2.png";
import "./NPC.css";

const mensajes = [
  "¡Bienvenido a UrbanFix!",
  "Soy tu asistente que te ayuda en la pagina urbanfix",
  "¿Quieres registrarte, iniciar sesión o ver reportes?",
  "Si ya tienes cuenta, inicia sesión dando click en el botón de arriba a la derecha, ingresa tus datos y presiona Entrar.",
  "Si aún no tienes cuenta, por favor regístrate con el botón que está al lado.",
  "También puedes mandar reportes y ayudar a mejorar tu ciudad.",
  "¡Estoy aquí para ayudarte!"
];

function NPC() {
  const [dialogIndex, setDialogIndex] = useState(-1); // -1 muestra solo "¿Necesitas ayuda?"
  const [showDialog, setShowDialog] = useState(false);
  const npcRef = useRef(null);
  const dialogRef = useRef(null);
  const [npcAnim, setNpcAnim] = useState(false);

  // 👉 Click para mostrar mensaje + explosión
  const handleClick = (e) => {
    e.stopPropagation();
    setShowDialog(true);
    setDialogIndex((prev) => (prev + 1) % mensajes.length);
    triggerExplosion();
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setDialogIndex(-1);
  };

  // Cerrar al dar click afuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        npcRef.current &&
        !npcRef.current.contains(event.target) &&
        dialogRef.current &&
        !dialogRef.current.contains(event.target)
      ) {
        handleCloseDialog();
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  // Animación idle
  useEffect(() => {
    const interval = setInterval(() => {
      setNpcAnim((prev) => !prev);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // 💥 Generar partículas explosivas
  const triggerExplosion = () => {
    const container = npcRef.current;
    if (!container) return;

    for (let i = 0; i < 12; i++) {
      const particle = document.createElement("div");
      particle.classList.add("npc-particle");

      // Color aleatorio
      const colors = ["yellow", "gray", "black"];
      particle.classList.add(colors[Math.floor(Math.random() * colors.length)]);

      // Dirección aleatoria
      const angle = Math.random() * 2 * Math.PI;
      const distance = 50 + Math.random() * 60;

      particle.style.setProperty("--tx", `${Math.cos(angle) * distance}px`);
      particle.style.setProperty("--ty", `${Math.sin(angle) * distance}px`);

      container.appendChild(particle);

      // Animar
      requestAnimationFrame(() => particle.classList.add("explode"));

      // Remover al terminar
      particle.addEventListener("animationend", () => particle.remove());
    }
  };

  return (
    <>
      <div className="npc-fixed-container" ref={npcRef}>
        <img
          src={urbalingoImg}
          alt="NPC UrbanFix"
          className={`npc-image ${npcAnim ? "jump" : "spin"}`}
          onClick={handleClick}
          title="Haz click para hablar conmigo"
        />
        {!showDialog && <div className="npc-help-bubble">¿Necesitas ayuda?</div>}
      </div>

      {showDialog && (
        <div className="npc-dialog" ref={dialogRef}>
          <button className="npc-close-btn" onClick={handleCloseDialog}>❌</button>
          <p className="dialog-text">{mensajes[dialogIndex]}</p>
          <p className="click-info">(Haz click en mí para continuar)</p>
        </div>
      )}
    </>
  );
}

export default NPC;
