-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 19-11-2025 a las 08:49:07
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `urbanfix_crud`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `archivos_reporte`
--

CREATE TABLE `archivos_reporte` (
  `id` int(11) NOT NULL,
  `id_reporte` int(11) DEFAULT NULL,
  `ruta` varchar(255) DEFAULT NULL,
  `tipo` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `archivos_reporte`
--

INSERT INTO `archivos_reporte` (`id`, `id_reporte`, `ruta`, `tipo`) VALUES
(7, 7, 'uploads\\1758776389884-hueco.jpg', 'image/jpeg'),
(8, 8, 'uploads\\1758776427879-1108387-tuberros.jpg', 'image/jpeg'),
(9, 9, 'uploads\\1758790577091-hueco.jpg', 'image/jpeg'),
(10, 10, 'uploads\\1758790577770-hueco.jpg', 'image/jpeg'),
(11, 11, 'uploads\\1758793128485-9x8Nu.jpg', 'image/jpeg'),
(12, 12, 'uploads\\1763172319368-GrabaciÃ³n de pantalla 2025-11-14 210503.mp4', 'video/mp4'),
(13, 12, 'uploads\\1763172319372-Captura de pantalla 2025-11-14 203316.png', 'image/png'),
(14, 13, 'uploads\\1763327185063-GrabaciÃ³n de pantalla 2025-11-14 210503.mp4', 'video/mp4'),
(15, 14, 'uploads\\1763328109112-GrabaciÃ³n de pantalla 2025-11-14 210503.mp4', 'video/mp4'),
(16, 15, 'uploads\\1763513924063-GrabaciÃ³n de pantalla 2025-11-14 210503.mp4', 'video/mp4'),
(17, 16, 'uploads\\1763535749718-GrabaciÃ³n de pantalla 2025-11-14 210503.mp4', 'video/mp4'),
(18, 17, 'uploads\\1763536346337-GrabaciÃ³n de pantalla 2025-11-14 210503.mp4', 'video/mp4'),
(19, 17, 'uploads\\1763536346339-Captura de pantalla 2025-11-14 232436.png', 'image/png');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `comentarios_reportes`
--

CREATE TABLE `comentarios_reportes` (
  `id` int(11) NOT NULL,
  `id_reporte` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `comentario` text NOT NULL,
  `fecha_creado` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `comentarios_reportes`
--

INSERT INTO `comentarios_reportes` (`id`, `id_reporte`, `id_usuario`, `comentario`, `fecha_creado`) VALUES
(1, 13, 18, 'sdasdadasdsa', '2025-11-16 21:20:18'),
(2, 13, 18, 'sadssadsadsadsdas', '2025-11-16 21:20:26'),
(3, 13, 18, 'sssssssssss', '2025-11-16 21:20:36'),
(4, 14, 18, 'asdasadsd', '2025-11-16 21:32:38'),
(5, 14, 18, 'adasdaaddad', '2025-11-16 21:32:54'),
(6, 14, 18, 'adasdasdassssssssss', '2025-11-16 21:33:03'),
(7, 14, 18, 'que mierda de reporte', '2025-11-16 21:38:01'),
(8, 14, 3, 'si es verdad ese hueco a molestado muchos ususarios', '2025-11-16 21:38:55'),
(9, 7, 3, 'dasdsadsadasdsa', '2025-11-16 21:46:23'),
(10, 14, 3, 'ffffffff', '2025-11-18 23:30:13'),
(11, 12, 3, 'sssssss', '2025-11-19 00:27:23'),
(12, 12, 3, 'skibirit toilet', '2025-11-19 00:29:24'),
(13, 14, 3, ':p', '2025-11-19 00:57:36'),
(14, 15, 3, 'venecas', '2025-11-19 00:58:52'),
(15, 15, 21, 'venecas', '2025-11-19 00:59:48'),
(16, 14, 3, 'sssss', '2025-11-19 07:02:07'),
(17, 16, 21, 'es verdad este bache es peligroso', '2025-11-19 07:11:12'),
(18, 16, 21, 'hola hola hola', '2025-11-19 07:15:41'),
(19, 17, 3, 'bla bla bla', '2025-11-19 07:24:25'),
(20, 17, 21, 'fghjk,kjhgfghjklkjhg', '2025-11-19 07:41:14');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `historial_estado_reporte`
--

CREATE TABLE `historial_estado_reporte` (
  `id` int(11) NOT NULL,
  `id_reporte` int(11) DEFAULT NULL,
  `estado_anterior` varchar(50) DEFAULT NULL,
  `estado_nuevo` varchar(50) DEFAULT NULL,
  `fecha_cambio` datetime DEFAULT NULL,
  `modificado_por` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `juntas_accion_comunal`
--

CREATE TABLE `juntas_accion_comunal` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `localidad` varchar(100) NOT NULL,
  `direccion` varchar(200) DEFAULT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `correo` varchar(100) DEFAULT NULL,
  `id_usuario` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `juntas_accion_comunal`
--

INSERT INTO `juntas_accion_comunal` (`id`, `nombre`, `localidad`, `direccion`, `telefono`, `correo`, `id_usuario`) VALUES
(1, 'abc', 'kennedy', 'calle 67 #50 - 70', '424234', 'abc@gmail.com', 10);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `mediciones_bache`
--

CREATE TABLE `mediciones_bache` (
  `id` int(11) NOT NULL,
  `profundidad_cm` float DEFAULT NULL,
  `ancho_cm` float DEFAULT NULL,
  `largo_cm` float DEFAULT NULL,
  `fecha_medicion` datetime DEFAULT NULL,
  `id_reporte` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `notificaciones`
--

CREATE TABLE `notificaciones` (
  `id` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `tipo` varchar(50) NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `mensaje` text NOT NULL,
  `id_reporte` int(11) DEFAULT NULL,
  `id_comentario` int(11) DEFAULT NULL,
  `leida` tinyint(1) DEFAULT 0,
  `fecha_creado` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `notificaciones`
--

INSERT INTO `notificaciones` (`id`, `id_usuario`, `tipo`, `titulo`, `mensaje`, `id_reporte`, `id_comentario`, `leida`, `fecha_creado`) VALUES
(1, 18, 'nuevo_comentario', '💬 Nuevo comentario en tu reporte', 'janner comentó en tu reporte de calle 123 # 67 - 89: \":p\"', 14, 13, 0, '2025-11-19 00:57:37'),
(2, 3, 'reporte_creado', '✅ Reporte creado exitosamente', 'Tu reporte en calle 999 # 99 99  ha sido creado y está en estado \"pendiente\"', 15, NULL, 1, '2025-11-19 00:58:44'),
(3, 3, 'nuevo_comentario', '💬 Nuevo comentario en tu reporte', 'Jhon comentó en tu reporte de calle 999 # 99 99 : \"venecas\"', 15, 15, 1, '2025-11-19 00:59:48'),
(4, 18, 'nuevo_comentario', '💬 Nuevo comentario en tu reporte', 'janner comentó en tu reporte de calle 123 # 67 - 89: \"sssss\"', 14, 16, 0, '2025-11-19 07:02:07'),
(5, 3, 'reporte_creado', '✅ Reporte creado exitosamente', 'Tu reporte en calle 20 20 20 ha sido creado y está en estado \"pendiente\"', 16, NULL, 1, '2025-11-19 07:02:29'),
(6, 3, 'nuevo_comentario', '💬 Nuevo comentario en tu reporte', 'jhon comentó en tu reporte de calle 20 20 20: \"es verdad este bache es peligroso\"', 16, 17, 1, '2025-11-19 07:11:12'),
(7, 21, 'reporte_creado', '✅ Reporte creado exitosamente', 'Tu reporte en calle 200 # 30 - 80 ha sido creado y está en estado \"pendiente\"', 17, NULL, 1, '2025-11-19 07:12:26'),
(8, 3, 'nuevo_comentario', '💬 Nuevo comentario en tu reporte', 'veneca comentó en tu reporte de calle 20 20 20: \"hola hola hola\"', 16, 18, 1, '2025-11-19 07:15:41'),
(9, 21, 'nuevo_comentario', '💬 Nuevo comentario en tu reporte', 'janner comentó en tu reporte de calle 200 # 30 - 80: \"bla bla bla\"', 17, 19, 1, '2025-11-19 07:24:25'),
(10, 3, 'nuevo_comentario', '💬 Nuevo comentario en reporte seguido', 'gggggggg también comentó en el reporte de calle 200 # 30 - 80', 17, 20, 0, '2025-11-19 07:41:14');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reportes`
--

CREATE TABLE `reportes` (
  `id` int(11) NOT NULL,
  `descripcion` text NOT NULL,
  `ubicacion` varchar(200) DEFAULT NULL,
  `estado` enum('abierto','en_progreso','resuelto') DEFAULT 'abierto',
  `fecha` datetime DEFAULT NULL,
  `id_usuario` int(11) NOT NULL,
  `titulo` varchar(255) DEFAULT NULL,
  `id_tipo_bache` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `reportes`
--

INSERT INTO `reportes` (`id`, `descripcion`, `ubicacion`, `estado`, `fecha`, `id_usuario`, `titulo`, `id_tipo_bache`) VALUES
(7, 'el daño de un bache que a provocado accidentes a los motociclistas', 'calle 40 sur #59 - 52', '', '2025-09-24 23:59:49', 3, 'Reporte 1758776389904', 1),
(8, 'es muy grave :,v ', 'calle 40 norte #100 - 90', 'resuelto', '2025-09-25 00:00:27', 3, 'Reporte 1758776427923', 2),
(9, 'necesita arreglo urgente ', 'calle 20 #40 - 7', '', '2025-09-25 03:56:17', 3, 'Reporte 1758790577806', 1),
(10, 'necesita arreglo urgente ', 'calle 20 #40 - 7', 'resuelto', '2025-09-25 03:56:19', 3, 'Reporte 1758790577820', 1),
(11, 'necesita arreglo', 'calle 90 norte #50 90', 'en_progreso', '2025-09-25 04:38:48', 3, 'Reporte 1758793128580', 2),
(12, 'adadadas', 'Lat: 4.58752, Lon: -74.14088', 'abierto', '2025-11-14 21:05:19', 3, 'Reporte 1763172319387', 2),
(13, 'asdasdsa', 'calle 50 de sur ', 'abierto', '2025-11-16 16:06:25', 18, 'Reporte 1763327185069', 1),
(14, 'qwertyuio', 'calle 123 # 67 - 89', 'resuelto', '2025-11-16 16:21:49', 18, 'Reporte 1763328109116', 3),
(15, 'asdasdsadads', 'calle 999 # 99 99 ', '', '2025-11-18 19:58:44', 3, 'Reporte 1763513924069', 1),
(16, 'sasasdadwdatgrgfgbg', 'calle 20 20 20', '', '2025-11-19 02:02:29', 3, 'Reporte 1763535749730', 3),
(17, 'este bache es peligroso ', 'calle 200 # 30 - 80', '', '2025-11-19 02:12:26', 21, 'Reporte 1763536346353', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--

CREATE TABLE `roles` (
  `id` int(11) NOT NULL,
  `nombre` enum('admin','ciudadano','jac') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `roles`
--

INSERT INTO `roles` (`id`, `nombre`) VALUES
(1, 'admin'),
(2, 'ciudadano'),
(3, 'jac');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tipos_bache`
--

CREATE TABLE `tipos_bache` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `gravedad` enum('leve','media','alta') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `tipos_bache`
--

INSERT INTO `tipos_bache` (`id`, `nombre`, `descripcion`, `gravedad`) VALUES
(1, 'Alta', 'Bache profundo que representa riesgo grave', 'alta'),
(2, 'Media', 'Bache moderado que afecta el tráfico', 'media'),
(3, 'Baja', 'Bache superficial o menor', 'leve');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `apellido` varchar(100) NOT NULL,
  `documento` varchar(10) NOT NULL,
  `correo` varchar(100) NOT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `contrasena` varchar(200) NOT NULL,
  `id_rol` int(11) NOT NULL,
  `id_junta` int(11) DEFAULT NULL,
  `estado` varchar(20) DEFAULT 'activo',
  `intentos_fallidos` int(11) DEFAULT 0,
  `bloqueo_hasta` datetime DEFAULT NULL,
  `avatar` longtext DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `nombre`, `apellido`, `documento`, `correo`, `telefono`, `contrasena`, `id_rol`, `id_junta`, `estado`, `intentos_fallidos`, `bloqueo_hasta`, `avatar`) VALUES
(3, 'janner', 'godoy', '2342342344', 'jhon@gmail.com', '', '$2b$10$D3imF5qD2xxNVdzsqf6VwOHSI6M90TkviSdPKeWhZDS4uKbW/qRgC', 2, NULL, 'activo', 0, NULL, 'data:image/png;base64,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');
INSERT INTO `usuarios` (`id`, `nombre`, `apellido`, `documento`, `correo`, `telefono`, `contrasena`, `id_rol`, `id_junta`, `estado`, `intentos_fallidos`, `bloqueo_hasta`, `avatar`) VALUES
(10, 'Ramiro', 'Andres', '2131313123', 'ramiro@gmail.com', NULL, '$2b$10$jKvOdTUscosPMPHfJZ1MLO9/eCHZPeAn/iQxR5GUHaRvLS.kKM0d.', 3, NULL, 'activo', 0, NULL, NULL),
(11, 'Miguel', 'Parados', '3123122313', 'miguel@gmail.com', NULL, '$2b$10$tkVe6dm3dntEyDCNCQUqoe3UtVf4KfyDmgdlOSKsbf.iDmwNChy3u', 1, NULL, 'activo', 0, NULL, NULL),
(18, 'asdasdas', 'adsasdasd', '1233223', 'esteban@gmail.com', '', '$2b$10$QBtqzhxcGznWVQ9fxZX5yuaTyRTC..1dnLE5TbuLwzfsrxC0lo0Ry', 2, NULL, 'activo', 0, NULL, NULL),
(20, 'Jhon', 'Godoy', '31231232', 'giovannyurigod655@gmail.com', NULL, '$2b$10$yNIsjJWrzqGNTB7zDyWGPeLkYyZWnbLrhcAAu6DDbxfuvzDVqiD7a', 2, NULL, 'activo', 0, '2025-11-03 15:20:15', NULL),
(21, 'gggggggg', 'romero', '123456', 'adjasdaskk@gmail.com', '', '$2b$10$1L6S2rPiMKuXgk3titTJ/uaGrkR2rhwS5MoN5C7QHSGkwvC1Zvq0m', 2, NULL, 'activo', 0, NULL, 'data:image/jpeg;base64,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');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `archivos_reporte`
--
ALTER TABLE `archivos_reporte`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_reporte` (`id_reporte`);

--
-- Indices de la tabla `comentarios_reportes`
--
ALTER TABLE `comentarios_reportes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_reporte` (`id_reporte`),
  ADD KEY `id_usuario` (`id_usuario`);

--
-- Indices de la tabla `historial_estado_reporte`
--
ALTER TABLE `historial_estado_reporte`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_reporte` (`id_reporte`),
  ADD KEY `modificado_por` (`modificado_por`);

--
-- Indices de la tabla `juntas_accion_comunal`
--
ALTER TABLE `juntas_accion_comunal`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_usuario` (`id_usuario`);

--
-- Indices de la tabla `mediciones_bache`
--
ALTER TABLE `mediciones_bache`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_reporte` (`id_reporte`);

--
-- Indices de la tabla `notificaciones`
--
ALTER TABLE `notificaciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_usuario` (`id_usuario`),
  ADD KEY `id_reporte` (`id_reporte`),
  ADD KEY `id_comentario` (`id_comentario`);

--
-- Indices de la tabla `reportes`
--
ALTER TABLE `reportes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_usuario` (`id_usuario`),
  ADD KEY `id_tipo_bache` (`id_tipo_bache`);

--
-- Indices de la tabla `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tipos_bache`
--
ALTER TABLE `tipos_bache`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `documento` (`documento`),
  ADD UNIQUE KEY `correo` (`correo`),
  ADD KEY `id_rol` (`id_rol`),
  ADD KEY `id_junta` (`id_junta`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `archivos_reporte`
--
ALTER TABLE `archivos_reporte`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT de la tabla `comentarios_reportes`
--
ALTER TABLE `comentarios_reportes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT de la tabla `historial_estado_reporte`
--
ALTER TABLE `historial_estado_reporte`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `juntas_accion_comunal`
--
ALTER TABLE `juntas_accion_comunal`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `mediciones_bache`
--
ALTER TABLE `mediciones_bache`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `notificaciones`
--
ALTER TABLE `notificaciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de la tabla `reportes`
--
ALTER TABLE `reportes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT de la tabla `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `tipos_bache`
--
ALTER TABLE `tipos_bache`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `archivos_reporte`
--
ALTER TABLE `archivos_reporte`
  ADD CONSTRAINT `archivos_reporte_ibfk_1` FOREIGN KEY (`id_reporte`) REFERENCES `reportes` (`id`);

--
-- Filtros para la tabla `comentarios_reportes`
--
ALTER TABLE `comentarios_reportes`
  ADD CONSTRAINT `comentarios_reportes_ibfk_1` FOREIGN KEY (`id_reporte`) REFERENCES `reportes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `comentarios_reportes_ibfk_2` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `historial_estado_reporte`
--
ALTER TABLE `historial_estado_reporte`
  ADD CONSTRAINT `historial_estado_reporte_ibfk_1` FOREIGN KEY (`id_reporte`) REFERENCES `reportes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `historial_estado_reporte_ibfk_2` FOREIGN KEY (`modificado_por`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Filtros para la tabla `juntas_accion_comunal`
--
ALTER TABLE `juntas_accion_comunal`
  ADD CONSTRAINT `fk_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `mediciones_bache`
--
ALTER TABLE `mediciones_bache`
  ADD CONSTRAINT `mediciones_bache_ibfk_1` FOREIGN KEY (`id_reporte`) REFERENCES `reportes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `notificaciones`
--
ALTER TABLE `notificaciones`
  ADD CONSTRAINT `notificaciones_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id`),
  ADD CONSTRAINT `notificaciones_ibfk_2` FOREIGN KEY (`id_reporte`) REFERENCES `reportes` (`id`),
  ADD CONSTRAINT `notificaciones_ibfk_3` FOREIGN KEY (`id_comentario`) REFERENCES `comentarios_reportes` (`id`);

--
-- Filtros para la tabla `reportes`
--
ALTER TABLE `reportes`
  ADD CONSTRAINT `reportes_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `reportes_ibfk_2` FOREIGN KEY (`id_tipo_bache`) REFERENCES `tipos_bache` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Filtros para la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD CONSTRAINT `usuarios_ibfk_1` FOREIGN KEY (`id_junta`) REFERENCES `juntas_accion_comunal` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `usuarios_ibfk_2` FOREIGN KEY (`id_rol`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
