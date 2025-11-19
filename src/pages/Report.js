import React, { useEffect, useState } from "react";
import "./Report.css"; 
import logoUrban from '../assets/images/logoUrban.png';
import Notifications, { NotificationBadge, useNotifications } from '../components/Notifications';

export default function Report({ goHome, goPerfil, user = { id:1, name: 'Jhon Gomez', avatar: null, zone: 'Bogotá ' } }) {

  const [reports, setReports] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [mapCenter, setMapCenter] = useState({ lat: 4.711, lon: -74.072 });
  const [newReport, setNewReport] = useState({ 
    location:'', 
    severity:'', 
    desc:'', 
    photo: null,
    video: null,
    coords:null,
    localidad: '' 
  });
  
  // Estados para filtros avanzados
  const [filter, setFilter] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('todas');
  const [filterLocalidad, setFilterLocalidad] = useState('todas');
  const [filterEstado, setFilterEstado] = useState('todos');
  const [viewMode, setViewMode] = useState('individual');
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Nuevos estados para las funcionalidades solicitadas
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState('fecha');
  const [sortOrder, setSortOrder] = useState('desc');
  const [editForm, setEditForm] = useState({
    severity: '',
    estado: '',
    comentarios: ''
  });
  const [busquedaCercana, setBusquedaCercana] = useState({
    activa: false,
    radio: 1,
    lat: null,
    lon: null
  });

  // Nuevo estado para comentarios
  const [commentOpen, setCommentOpen] = useState(false);
  const [selectedReportForComment, setSelectedReportForComment] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState({});

  // Nuevos estados para el modal de detalles
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedReportDetail, setSelectedReportDetail] = useState(null);

  // 🔔 NUEVOS ESTADOS PARA NOTIFICACIONES
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // ⚙️ NUEVO ESTADO PARA AJUSTES
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState({
    // Preferencias de visualización
    tema: 'claro',
    densidadReportes: 'normal',
    notificacionesPush: true,
    notificacionesEmail: false,
    
    // Preferencias de mapa
    tipoMapa: 'standard',
    mostrarHeatmap: false,
    radioBusquedaDefault: 1,
    
    // Preferencias de privacidad
    compartirUbicacion: true,
    perfilPublico: false,
    
    // Preferencias de notificaciones
    notifNuevosReportes: true,
    notifComentarios: true,
    notifCambiosEstado: true,
    notifReportesCercanos: true,

    // Preferencias de reporte
    recordatorioVideo: true,
    validacionUbicacion: true,
    sugerirLocalidad: true,

    // Accesibilidad
    fontSize: 'normal',
    highContrast: false
  });

  // 🔔 Usar el hook personalizado para notificaciones
  const { unreadCount } = useNotifications(user.id);

  // Sistema de roles
  const userRoles = {
    ciudadano: ['crear', 'ver'],
    administrador: ['crear', 'editar', 'eliminar', 'cambiar_estado']
  };

  // Estados posibles para reportes
  const estadosReporte = ['pendiente', 'en_progreso', 'resuelto', 'rechazado'];

  // Localidades de Bogotá
  const localidadesBogota = [
    'Usaquén', 'Chapinero', 'Santa Fe', 'San Cristóbal', 'Usme',
    'Tunjuelito', 'Bosa', 'Kennedy', 'Fontibón', 'Engativá',
    'Suba', 'Barrios Unidos', 'Teusaquillo', 'Los Mártires',
    'Antonio Nariño', 'Puente Aranda', 'La Candelaria',
    'Rafael Uribe Uribe', 'Ciudad Bolívar', 'Sumapaz', 'Todas'
  ];

  // 🔧 Función para validar archivos
  const validarArchivo = (file, maxSize, tiposPermitidos) => {
    if (!file) return { valido: false, error: 'No se seleccionó archivo' };
    
    // Validar tipo
    const tipoValido = tiposPermitidos.some(tipo => file.type.startsWith(tipo));
    if (!tipoValido) {
      return { 
        valido: false, 
        error: `Tipo de archivo no permitido. Formatos aceptados: ${tiposPermitidos.join(', ')}` 
      };
    }
    
    // Validar tamaño (en bytes)
    if (file.size > maxSize) {
      const sizeMB = (maxSize / (1024 * 1024)).toFixed(1);
      return { 
        valido: false, 
        error: `Archivo demasiado grande. Tamaño máximo: ${sizeMB}MB` 
      };
    }
    
    return { valido: true, error: null };
  };

  // 📍 Función para buscar reportes cercanos
  const buscarCercanos = (lat, lon, radioKm) => {
    if (!lat || !lon) return [];
    
    const reportesCercanos = reports.filter(report => {
      if (!report.coords) return false;
      
      // Fórmula de Haversine para calcular distancia
      const R = 6371; // Radio de la Tierra en km
      const dLat = (report.coords.lat - lat) * Math.PI / 180;
      const dLon = (report.coords.lon - lon) * Math.PI / 180;
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat * Math.PI / 180) * Math.cos(report.coords.lat * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distancia = R * c;
      
      return distancia <= radioKm;
    });
    
    return reportesCercanos;
  };

  // 🎯 Activar búsqueda por ubicación actual
  const activarBusquedaCercana = () => {
    if (!navigator.geolocation) {
      alert('Geolocalización no soportada en este navegador');
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        
        setBusquedaCercana({
          activa: true,
          radio: 1,
          lat: lat,
          lon: lon
        });
        
        setMapCenter({ lat, lon });
        alert(`✅ Búsqueda cercana activada - Radio: 1km alrededor de tu ubicación`);
      },
      (error) => {
        alert('Error obteniendo ubicación: ' + error.message);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // 📱 Detectar cambios en el tamaño de pantalla
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 👉 Cargar ajustes guardados al iniciar
  useEffect(() => {
    const savedSettings = localStorage.getItem('urbanfix-settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  // Función para detectar localidad basada en coordenadas o texto
  const detectarLocalidad = (ubicacion, coords) => {
    if (!ubicacion) return 'No especificada';
    
    const ubicacionLower = ubicacion.toLowerCase();
    
    const keywords = {
      'usaquén': 'Usaquén', 'chapinero': 'Chapinero', 'santa fe': 'Santa Fe',
      'san cristóbal': 'San Cristóbal', 'usme': 'Usme', 'tunjuelito': 'Tunjuelito',
      'bosa': 'Bosa', 'kennedy': 'Kennedy', 'fontibón': 'Fontibón', 'engativá': 'Engativá',
      'suba': 'Suba', 'barrios unidos': 'Barrios Unidos', 'teusaquillo': 'Teusaquillo',
      'mártires': 'Los Mártires', 'antonio nariño': 'Antonio Nariño', 'puente aranda': 'Puente Aranda',
      'candelaria': 'La Candelaria', 'rafael uribe': 'Rafael Uribe Uribe', 
      'ciudad bolívar': 'Ciudad Bolívar', 'sumapaz': 'Sumapaz'
    };

    for (const [keyword, localidad] of Object.entries(keywords)) {
      if (ubicacionLower.includes(keyword)) return localidad;
    }

    if (coords) {
      const localidadesCoords = {
        'Usaquén': { lat: 4.783, lon: -74.033 }, 'Kennedy': { lat: 4.650, lon: -74.150 },
        'Suba': { lat: 4.750, lon: -74.083 }, 'Bosa': { lat: 4.617, lon: -74.200 },
        'Engativá': { lat: 4.717, lon: -74.117 }, 'Ciudad Bolívar': { lat: 4.567, lon: -74.150 },
        'Chapinero': { lat: 4.650, lon: -74.067 }, 'Fontibón': { lat: 4.683, lon: -74.150 }
      };

      let localidadCercana = 'Otra zona';
      let distanciaMinima = Infinity;

      for (const [localidad, coordLocalidad] of Object.entries(localidadesCoords)) {
        const distancia = Math.sqrt(
          Math.pow(coordLocalidad.lat - coords.lat, 2) + 
          Math.pow(coordLocalidad.lon - coords.lon, 2)
        );
        if (distancia < distanciaMinima) {
          distanciaMinima = distancia;
          localidadCercana = localidad;
        }
      }

      return distanciaMinima < 0.05 ? localidadCercana : 'Otra zona';
    }

    return 'Otra zona';
  };

  // 👉 Función para cargar reportes del backend CON comentarios
  const fetchReports = async () => {
    try {
      setLoading(true);
      console.log("🔄 Cargando reportes con comentarios...");
      
      const res = await fetch("http://localhost:4000/reportes");
      const data = await res.json();
      
      console.log("📥 Datos recibidos:", data);
      
      if (data.success && data.data) {
        // Cargar comentarios para cada reporte
        const reportsWithComments = await Promise.all(
          data.data.map(async (r) => {
            try {
              // Cargar comentarios por separado
              const commentsRes = await fetch(`http://localhost:4000/reportes/${r.id}/comentarios`);
              const commentsData = await commentsRes.json();
              
              const comentariosProcesados = commentsData.success 
                ? (commentsData.data || []).map(comentario => ({
                    id: comentario.id,
                    usuario: comentario.usuario_nombre || 'Anónimo',
                    comentario: comentario.comentario,
                    fecha: comentario.fecha_creado
                  }))
                : [];

              let img = null, video = null;
              if (r.archivos && r.archivos.length > 0) {
                const firstFile = r.archivos[0];
                const fileUrl = firstFile.url || firstFile.ruta;
                if (fileUrl) {
                  const fullUrl = fileUrl.startsWith('http') ? fileUrl : `http://localhost:4000${fileUrl}`;
                  if (firstFile.tipo && firstFile.tipo.startsWith('image/')) {
                    img = fullUrl;
                  } else if (firstFile.tipo && firstFile.tipo.startsWith('video/')) {
                    video = fullUrl;
                  }
                }
              }

              let coords = null;
              if (r.coordenadas) {
                coords = r.coordenadas;
              } else if (r.latitud && r.longitud) {
                coords = { lat: parseFloat(r.latitud), lon: parseFloat(r.longitud) };
              }

              let severity = 'Media';
              if (r.tipo_bache === 1 || r.severity === 'Alta' || r.gravedad === 'alta') {
                severity = 'Alta';
              } else if (r.tipo_bache === 2 || r.severity === 'Media' || r.gravedad === 'media') {
                severity = 'Media';
              } else if (r.tipo_bache === 3 || r.severity === 'Baja' || r.gravedad === 'baja') {
                severity = 'Baja';
              }

              const localidad = detectarLocalidad(r.ubicacion || r.location, coords);

              return {
                id: r.id,
                location: r.ubicacion || r.location || 'Ubicación no especificada',
                severity: severity,
                desc: r.descripcion || r.desc || "Sin descripción",
                coords: coords,
                img: img,
                video: video,
                localidad: localidad,
                fecha: r.fecha_creado || r.fecha || r.created_at || new Date().toISOString(),
                usuario: r.nombre_usuario || r.usuario || 'Anónimo',
                estado: r.estado || 'pendiente',
                comentarios: comentariosProcesados
              };
            } catch (error) {
              console.error(`❌ Error cargando comentarios para reporte ${r.id}:`, error);
              // Retornar reporte sin comentarios en caso de error
              return {
                id: r.id,
                location: r.ubicacion || r.location || 'Ubicación no especificada',
                severity: 'Media',
                desc: r.descripcion || r.desc || "Sin descripción",
                coords: null,
                img: null,
                video: null,
                localidad: 'No especificada',
                fecha: r.fecha_creado || r.fecha || new Date().toISOString(),
                usuario: r.nombre_usuario || r.usuario || 'Anónimo',
                estado: r.estado || 'pendiente',
                comentarios: []
              };
            }
          })
        );
        
        setReports(reportsWithComments);
        console.log("✅ Reportes cargados con comentarios:", reportsWithComments.length);
      } else {
        console.warn("⚠️ No se recibieron datos de reportes");
        setReports([]);
      }
    } catch (err) {
      console.error("❌ Error al obtener reportes:", err);
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  // 👉 Cargar reportes al iniciar
  useEffect(() => {
    fetchReports();
  }, [user.id]);

  useEffect(() => {
    const t = setTimeout(() => setWelcomeOpen(false), 8000);
    return () => clearTimeout(t);
  }, []);

  const toggleMenu = () => setMenuOpen(v => !v);
  const openAdd = () => setAddOpen(true);
  const closeAdd = () => { 
    setAddOpen(false); 
    setNewReport({ 
      location:'', 
      severity:'', 
      desc:'', 
      photo: null,
      video: null,
      coords:null, 
      localidad: '' 
    }); 
  };

  // ✏️ Funciones para edición de reportes
  const openEdit = (report) => {
    setSelectedReport(report);
    setEditForm({
      severity: report.severity,
      estado: report.estado,
      comentarios: ''
    });
    setEditOpen(true);
  };

  const closeEdit = () => {
    setEditOpen(false);
    setSelectedReport(null);
    setEditForm({ severity: '', estado: '', comentarios: '' });
  };

  const submitEdit = async () => {
    if (!selectedReport) return;

    try {
      console.log("🔄 Enviando edición del reporte:", selectedReport.id);
      console.log("📊 Datos a enviar:", editForm);

      const res = await fetch(`http://localhost:4000/reportes/${selectedReport.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          severity: editForm.severity,
          estado: editForm.estado,
          comentario: editForm.comentarios,
          id_usuario: user.id // Agregar el ID del usuario para los comentarios
        })
      });

      const data = await res.json();
      console.log("📨 Respuesta del servidor:", data);
      
      if (data.success) {
        await fetchReports();
        closeEdit();
        alert('✅ Reporte actualizado correctamente');
      } else {
        alert('❌ Error al actualizar el reporte: ' + (data.error || 'Error desconocido'));
      }
    } catch (error) {
      console.error('❌ Error completo al editar reporte:', error);
      alert('❌ Error del servidor al actualizar: ' + error.message);
    }
  };

  // 💬 Funciones para comentarios - ✅ CORREGIDA
  const openComment = (report) => {
    setSelectedReportForComment(report);
    setNewComment('');
    setCommentOpen(true);
  };

  const closeComment = () => {
    setCommentOpen(false);
    setSelectedReportForComment(null);
    setNewComment('');
  };

  const submitComment = async () => {
    if (!selectedReportForComment || !newComment.trim()) {
      alert('❌ Por favor escribe un comentario');
      return;
    }

    try {
      console.log("🔄 Enviando comentario...");
      console.log("Reporte ID:", selectedReportForComment.id);
      console.log("Usuario ID:", user.id);
      console.log("Comentario:", newComment);

      const response = await fetch(`http://localhost:4000/reportes/${selectedReportForComment.id}/comentarios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id_usuario: user.id,
          comentario: newComment.trim()
        }),
      });

      console.log("📨 Respuesta HTTP:", response.status, response.statusText);

      const data = await response.json();
      console.log("📊 Datos de respuesta:", data);

      if (data.success) {
        // ✅ ACTUALIZACIÓN CRÍTICA: Recargar los reportes COMPLETOS
        await fetchReports();
        
        // ✅ ACTUALIZACIÓN ADICIONAL: Actualizar el estado local del reporte específico
        const updatedReports = reports.map(report => {
          if (report.id === selectedReportForComment.id) {
            // Agregar el nuevo comentario al reporte actual
            const nuevoComentario = {
              id: data.data.id,
              usuario: data.data.usuario_nombre,
              comentario: newComment.trim(),
              fecha: data.data.fecha_creado
            };
            
            return {
              ...report,
              comentarios: [...(report.comentarios || []), nuevoComentario]
            };
          }
          return report;
        });
        
        setReports(updatedReports);
        
        // ✅ ACTUALIZAR también el reporte seleccionado si está abierto en algún modal
        if (selectedReportForComment) {
          setSelectedReportForComment(prev => ({
            ...prev,
            comentarios: [...(prev.comentarios || []), {
              id: data.data.id,
              usuario: data.data.usuario_nombre,
              comentario: newComment.trim(),
              fecha: data.data.fecha_creado
            }]
          }));
        }
        
        // ✅ Limpiar y cerrar
        setNewComment('');
        alert('✅ Comentario agregado correctamente');
        closeComment();
      } else {
        alert('❌ Error al agregar el comentario: ' + (data.error || ''));
      }
    } catch (error) {
      console.error('💥 Error completo al agregar comentario:', error);
      alert('❌ Error del servidor al agregar comentario: ' + error.message);
    }
  };

  // 👁️ Funciones para detalles del reporte
  const openDetail = (report) => {
    setSelectedReportDetail(report);
    setDetailOpen(true);
  };

  const closeDetail = () => {
    setDetailOpen(false);
    setSelectedReportDetail(null);
  };

  // 🔄 Manejar archivos separados
  const handlePhotoChange = (e) => { 
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      const validacion = validarArchivo(file, 5 * 1024 * 1024, ['image/']);
      
      if (validacion.valido) {
        setNewReport(n => ({...n, photo: file}));
      } else {
        alert(validacion.error);
        e.target.value = '';
      }
    }
  };

  const handleVideoChange = (e) => { 
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      const validacion = validarArchivo(file, 50 * 1024 * 1024, ['video/']);
      
      if (validacion.valido) {
        setNewReport(n => ({...n, video: file}));
      } else {
        alert(validacion.error);
        e.target.value = '';
      }
    }
  };

  // 🔄 Limpiar archivos individuales
  const clearPhoto = () => setNewReport(n => ({...n, photo: null}));
  const clearVideo = () => setNewReport(n => ({...n, video: null}));

  const locateMe = () => {
    if (!navigator.geolocation){ alert('Geolocalización no soportada'); return }
    navigator.geolocation.getCurrentPosition(pos=>{
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      setMapCenter({ lat, lon });
      const localidad = detectarLocalidad('', { lat, lon });
      setNewReport(n => ({ 
        ...n, 
        coords: { lat, lon }, 
        location: `Lat: ${lat.toFixed(5)}, Lon: ${lon.toFixed(5)}`,
        localidad 
      }));
    }, err=>{
      alert('No fue posible obtener la ubicación: '+err.message);
    }, { enableHighAccuracy: true });
  };

  const mapSeverityToTipo = (sev) => {
    switch(sev) {
      case "Alta": return 1;
      case "Media": return 2;
      case "Baja": return 3;
      default: return 2;
    }
  };

  // 👉 Enviar reporte
  const submitReport = async (e) => {
    e.preventDefault();

    if (!newReport.location || !newReport.severity || !newReport.desc || !newReport.video) {
      alert("❌ Debes completar todos los campos obligatorios.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("descripcion", newReport.desc);
      formData.append("ubicacion", newReport.location);
      formData.append("id_usuario", user.id.toString());
      formData.append("id_tipo_bache", mapSeverityToTipo(newReport.severity).toString());
      
      if (newReport.coords) {
        formData.append("latitud", newReport.coords.lat.toString());
        formData.append("longitud", newReport.coords.lon.toString());
      }
      
      formData.append("files", newReport.video);
      
      if (newReport.photo) {
        formData.append("files", newReport.photo);
      }

      const res = await fetch("http://localhost:4000/reportes", {
        method: "POST",
        body: formData
      });
      
      const data = await res.json();

      if (!data.success) {
        alert("❌ Error: " + (data.error || data.message));
        return;
      }

      await fetchReports();
      closeAdd();
      alert("✅ ¡Reporte enviado!");

    } catch (err) {
      console.error("❌ Error completo:", err);
      alert("❌ Error del servidor. Verifica la consola para más detalles.");
    }
  };

  const openInOSM = (lat, lon) => {
    window.open(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}`, '_blank');
  };

  const osmEmbedSrc = (lat, lon) => {
    const bbox = `${lon-0.005}%2C${lat-0.005}%2C${lon+0.005}%2C${lat+0.005}`;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`;
  };

  // ✅ Cerrar sesión
  const handleLogout = () => {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    if (typeof goHome === "function") {
      goHome();
    } else {
      window.location.href = "/";
    }
  };

  // 👉 Filtrar y ordenar reportes
  let filteredReports = reports.filter(r => {
    const coincideBusqueda = r.location.toLowerCase().includes(filter.toLowerCase()) ||
                            r.desc.toLowerCase().includes(filter.toLowerCase()) ||
                            r.localidad.toLowerCase().includes(filter.toLowerCase()) ||
                            r.usuario.toLowerCase().includes(filter.toLowerCase());
    
    const coincideSeveridad = filterSeverity === 'todas' || r.severity === filterSeverity;
    const coincideLocalidad = filterLocalidad === 'todas' || r.localidad === filterLocalidad;
    const coincideEstado = filterEstado === 'todos' || r.estado === filterEstado;

    return coincideBusqueda && coincideSeveridad && coincideLocalidad && coincideEstado;
  });

  // Aplicar búsqueda cercana si está activa
  if (busquedaCercana.activa && busquedaCercana.lat && busquedaCercana.lon) {
    filteredReports = buscarCercanos(busquedaCercana.lat, busquedaCercana.lon, busquedaCercana.radio);
  }

  // Ordenar reportes
  filteredReports.sort((a, b) => {
    let aValue, bValue;
    
    switch(sortBy) {
      case 'fecha':
        aValue = new Date(a.fecha);
        bValue = new Date(b.fecha);
        break;
      case 'severidad':
        const severidadOrder = { 'Alta': 3, 'Media': 2, 'Baja': 1 };
        aValue = severidadOrder[a.severity] || 0;
        bValue = severidadOrder[b.severity] || 0;
        break;
      case 'localidad':
        aValue = a.localidad;
        bValue = b.localidad;
        break;
      default:
        aValue = a[sortBy];
        bValue = b[sortBy];
    }
    
    if (sortOrder === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  // Paginación
  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedReports = filteredReports.slice(startIndex, startIndex + itemsPerPage);

  // 👉 Agrupar reportes por localidad
  const reportesAgrupados = filteredReports.reduce((acc, report) => {
    const localidad = report.localidad;
    if (!acc[localidad]) {
      acc[localidad] = {
        localidad,
        reportes: [],
        total: 0,
        alta: 0,
        media: 0,
        baja: 0
      };
    }
    
    acc[localidad].reportes.push(report);
    acc[localidad].total++;
    
    if (report.severity === 'Alta') acc[localidad].alta++;
    else if (report.severity === 'Media') acc[localidad].media++;
    else if (report.severity === 'Baja') acc[localidad].baja++;
    
    return acc;
  }, {});

  const gruposOrdenados = Object.values(reportesAgrupados)
    .sort((a, b) => b.total - a.total);

  // 👉 Componente para tarjeta de reporte individual - ✅ MEJORADO
  const ReportCard = ({ report }) => (
    <div className="report-card gray-card">
      <div className="report-header">
        <div className="report-meta">
          <span className="report-id">#{report.id}</span>
          <span className={`estado-badge ${report.estado}`}>
            {report.estado.replace('_', ' ')}
          </span>
        </div>
        {userRoles.administrador.includes('editar') && (
          <button 
            className="edit-btn"
            onClick={() => openEdit(report)}
            title="Editar reporte"
          >
            ✏️
          </button>
        )}
      </div>
      
      <div className="media">
        {report.img ? (
          <img src={report.img} alt="foto del reporte" />
        ) : report.video ? (
          <video controls width="100%" style={{ maxHeight:'200px' }}>
            <source src={report.video} type="video/mp4" />
            Tu navegador no soporta el video.
          </video>
        ) : (
          <div className="no-media">
            <svg width="78" height="78" viewBox="0 0 24 24" fill="none">
              <path d="M3 13c0-1.1.9-2 2-2h2l1-2 2 3h6l2 3h2c1.1 0 2-.9 2-2v6H3v-6z" fill="#2b2b2b"/>
            </svg>
            <div className="no-media-text">Sin multimedia</div>
          </div>
        )}
      </div>
      <div className="meta-row">
        <div className="left">
          <div className="location-text">{report.location}</div>
          <div className="meta-info">
             {report.localidad} • 👤 {report.usuario}
          </div>
        </div>
        <div className={`severity ${report.severity?.toLowerCase()}`}>
          {report.severity}
        </div>
      </div>
      <div className="desc">
        {report.desc}
      </div>
      
      {/* ✅ MEJORADO: Mostrar comentarios de manera más visible */}
      {(report.comentarios && report.comentarios.length > 0) && (
        <div className="comentarios-section">
          <div className="comentarios-title">
            💬 Comentarios ({report.comentarios.length})
          </div>
          {report.comentarios.slice(-2).map((comentario, index) => ( // Mostrar solo los 2 más recientes
            <div key={comentario.id || index} className="comentario">
              <div className="comentario-header">
                <strong>{comentario.usuario}</strong>
                <span className="comentario-fecha">
                  {new Date(comentario.fecha).toLocaleDateString()}
                </span>
              </div>
              <div className="comentario-texto">{comentario.comentario}</div>
            </div>
          ))}
          {report.comentarios.length > 2 && (
            <div className="mas-comentarios">
              +{report.comentarios.length - 2} comentarios más...
            </div>
          )}
        </div>
      )}
      
      {/* Mostrar comentarios adicionales si existen */}
      {comments[report.id] && comments[report.id].length > 0 && (
        <div className="comentarios-section">
          <div className="comentarios-title">💬 Comentarios adicionales:</div>
          {comments[report.id].map((comentario, index) => (
            <div key={index} className="comentario usuario">
              <strong>{comentario.usuario}:</strong> {comentario.comentario}
              <div className="comentario-fecha">
                {new Date(comentario.fecha).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="report-footer">
        <div className="fecha">
          {new Date(report.fecha).toLocaleDateString()}
        </div>
        <div className="buttons-row">
          <button className="loc-btn" onClick={() => { 
            report.coords ? setMapCenter(report.coords) : alert('No hay coordenadas disponibles'); 
          }}>
             Ver en mapa
          </button>
          <button className="loc-btn" onClick={() => openComment(report)}>
            💬 {report.comentarios ? `Comentarios (${report.comentarios.length})` : 'Comentar'}
          </button>
          <button className="loc-btn" onClick={() => openDetail(report)}>
            👁️ Ver detalles
          </button>
        </div>
      </div>
    </div>
  );

  // 👉 Componente para grupo de reportes por localidad
  const GrupoLocalidadCard = ({ grupo }) => (
    <div className="grupo-localidad-card">
      <div className="grupo-header">
        <h3> {grupo.localidad}</h3>
        <div className="grupo-stats">
          <span className="stat-total">📊 {grupo.total} reportes</span>
          {grupo.alta > 0 && <span className="stat-alta"> {grupo.alta} alta</span>}
          {grupo.media > 0 && <span className="stat-media"> {grupo.media} media</span>}
          {grupo.baja > 0 && <span className="stat-baja"> {grupo.baja} baja</span>}
        </div>
      </div>
      
      <div className="grupo-reportes">
        {grupo.reportes.slice(0, 3).map(report => (
          <div key={report.id} className="reporte-mini">
            <div className="mini-meta">
              <span className={`mini-severity ${report.severity?.toLowerCase()}`}>
                {report.severity?.charAt(0)}
              </span>
              <span className="mini-desc">{report.desc?.slice(0, 40)}...</span>
            </div>
            <button 
              className="mini-btn"
              onClick={() => report.coords && setMapCenter(report.coords)}
              title="Ver en mapa"
            >
              📍
            </button>
          </div>
        ))}
        {grupo.reportes.length > 3 && (
          <div className="mas-reportes">
            +{grupo.reportes.length - 3} reportes más...
          </div>
        )}
      </div>
      
      <div className="grupo-actions">
        <button 
          className="btn secondary small"
          onClick={() => {
            setFilterLocalidad(grupo.localidad);
            setViewMode('individual');
          }}
        >
          👁️ Ver todos
        </button>
        <button 
          className="btn small"
          onClick={() => {
            if (grupo.reportes[0]?.coords) {
              setMapCenter(grupo.reportes[0].coords);
            }
          }}
        >
           Ver en mapa
        </button>
      </div>
    </div>
  );

  return (
    <div className="rf-wrap">
      {/* HEADER */}
      <header className="rf-header">
        <div className="rf-logo" onClick={goHome}>
          <img src={logoUrban} alt="UrbanFix Logo" className="logo-square" />
          <div className="rf-title">UrbanFix</div>
        </div>
        
        {/* Barra de búsqueda movida a la sección de reportes */}

        <div className="rf-user">
          {user.avatar ? (
            <img src={user.avatar} alt="avatar"/>
          ) : (
            <img 
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=ffd600&color=000&rounded=true&size=128`} 
              alt="avatar" 
            />
          )}
          <div className="meta">
            <div className="name">{user.name}</div>
            <div className="zone">{user.zone}</div>
          </div>
          <button className="rf-hamburger" onClick={toggleMenu} aria-label="menu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M3 6h18M3 12h18M3 18h18" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
        
        <div className={`rf-menu ${menuOpen? 'show':''}`} role="menu">
          <button onClick={goPerfil}>👤 Perfil</button>
          <button onClick={fetchReports}>🔄 Actualizar reportes</button>
          <button 
            onClick={() => setNotificationsOpen(true)}
            style={{ position: 'relative' }}
          >
            🔔 Notificaciones
            <NotificationBadge count={unreadCount} />
          </button>
          <button onClick={() => setSettingsOpen(true)}>⚙️ Ajustes</button>
          <button onClick={handleLogout}>🚪 Cerrar sesión</button>
        </div>
      </header>

      {/* HERO */}
      <section className="rf-hero">
        <div className="rf-intro">
          <h2> Reportes de Baches - Bogotá</h2>
          <p>Visualiza y reporta baches con ubicación exacta. Filtra por localidad y severidad para identificar las zonas más críticas.</p>
          <div className="rf-actions">
            <button className="btn report-btn" onClick={openAdd}>📝 Nuevo reporte</button>
            <button className="btn secondary" onClick={locateMe}> Mi ubicación</button>
            <button className="btn secondary" onClick={activarBusquedaCercana}>
              🔍 Cercanos
            </button>
            <button className="btn secondary" onClick={fetchReports}>
              {loading ? '🔄 Cargando...' : '🔄 Actualizar'}
            </button>
            <div className="stats-badge">
              📊 {reports.length} reportes totales
            </div>
          </div>
          
          {/* Indicador de búsqueda cercana activa */}
          {busquedaCercana.activa && (
            <div className="cercana-activa">
              <span>🔍 Búsqueda cercana activa (Radio: {busquedaCercana.radio}km)</span>
              <button 
                className="btn small"
                onClick={() => setBusquedaCercana({ activa: false, radio: 1, lat: null, lon: null })}
              >
                ❌ Desactivar
              </button>
            </div>
          )}
        </div>
      </section>

      {/* GRID PRINCIPAL */}
      <div className="rf-grid">
        <div className="reports-list">
          {/* Barra de búsqueda movida aquí */}
          <div className="search-section">
            <div className={`filters-container ${isMobile ? 'mobile' : ''}`}>
              <input
                type="text"
                placeholder="Buscar por ubicación, descripción o localidad..."
                value={filter}
                onChange={e=>setFilter(e.target.value)}
                className="search-input"
              />
              
              <select 
                value={filterSeverity} 
                onChange={e=>setFilterSeverity(e.target.value)}
                className="filter-select"
              >
                <option value="todas">Todas las severidades</option>
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </select>
              
              <select 
                value={filterLocalidad} 
                onChange={e=>setFilterLocalidad(e.target.value)}
                className="filter-select"
              >
                <option value="todas">Todas las localidades</option>
                {localidadesBogota.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>

              <select 
                value={filterEstado} 
                onChange={e=>setFilterEstado(e.target.value)}
                className="filter-select"
              >
                <option value="todos">Todos los estados</option>
                {estadosReporte.map(estado => (
                  <option key={estado} value={estado}>
                    {estado.replace('_', ' ')}
                  </option>
                ))}
              </select>

              <div className="view-toggle">
                <button 
                  className={`toggle-btn ${viewMode === 'individual' ? 'active' : ''}`}
                  onClick={() => setViewMode('individual')}
                >
                  📋 Individual
                </button>
                <button 
                  className={`toggle-btn ${viewMode === 'agrupado' ? 'active' : ''}`}
                  onClick={() => setViewMode('agrupado')}
                >
                  🗂️ Agrupado
                </button>
              </div>
            </div>
          </div>

          <div className="section-header">
            <div className="section-title">
              <h3>
                {viewMode === 'individual' ? '📋 Reportes Individuales' : '🗂️ Reportes por Localidad'}
                <span className="results-count">({filteredReports.length} resultados)</span>
              </h3>
              
              {/* Controles de ordenamiento y paginación */}
              <div className="list-controls">
                <select 
                  value={sortBy} 
                  onChange={e => setSortBy(e.target.value)}
                  className="sort-select"
                >
                  <option value="fecha">Ordenar por fecha</option>
                  <option value="severidad">Ordenar por severidad</option>
                  <option value="localidad">Ordenar por localidad</option>
                </select>
                
                <button 
                  className="sort-order-btn"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                >
                  {sortOrder === 'asc' ? '↑' : '↓'}
                </button>
                
                <select 
                  value={itemsPerPage} 
                  onChange={e => setItemsPerPage(Number(e.target.value))}
                  className="page-select"
                >
                  <option value={5}>5 por página</option>
                  <option value={10}>10 por página</option>
                  <option value={20}>20 por página</option>
                  <option value={50}>50 por página</option>
                </select>
              </div>
            </div>
            
            {/* Resumen de filtros activos */}
            {(filter || filterSeverity !== 'todas' || filterLocalidad !== 'todas' || filterEstado !== 'todos') && (
              <div className="active-filters">
                <span>Filtros activos:</span>
                {filter && <span className="filter-tag">Busqueda: "{filter}"</span>}
                {filterSeverity !== 'todas' && <span className="filter-tag">Severidad: {filterSeverity}</span>}
                {filterLocalidad !== 'todas' && <span className="filter-tag">Localidad: {filterLocalidad}</span>}
                {filterEstado !== 'todos' && <span className="filter-tag">Estado: {filterEstado}</span>}
                {busquedaCercana.activa && <span className="filter-tag">📍 Búsqueda cercana</span>}
                <button 
                  className="clear-filters"
                  onClick={() => {
                    setFilter('');
                    setFilterSeverity('todas');
                    setFilterLocalidad('todas');
                    setFilterEstado('todos');
                    setBusquedaCercana({ activa: false, radio: 1, lat: null, lon: null });
                  }}
                >
                  🗑️ Limpiar
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Cargando reportes desde la base de datos...</p>
            </div>
          ) : (
            <>
              <div className="cards">
                {viewMode === 'individual' ? (
                  paginatedReports.length > 0 ? (
                    paginatedReports.map(r => <ReportCard key={r.id} report={r} />)
                  ) : (
                    <div className="no-results">
                      <div className="no-results-icon">🔍</div>
                      <p>No se encontraron reportes con los filtros actuales</p>
                      <button 
                        className="btn secondary"
                        onClick={() => {
                          setFilter('');
                          setFilterSeverity('todas');
                          setFilterLocalidad('todas');
                          setFilterEstado('todos');
                          setBusquedaCercana({ activa: false, radio: 1, lat: null, lon: null });
                        }}
                      >
                        Limpiar filtros
                      </button>
                    </div>
                  )
                ) : (
                  // Vista agrupada por localidad
                  gruposOrdenados.length > 0 ? (
                    gruposOrdenados.map(grupo => (
                      <GrupoLocalidadCard key={grupo.localidad} grupo={grupo} />
                    ))
                  ) : (
                    <div className="no-results">
                      <div className="no-results-icon">🗂️</div>
                      <p>No hay reportes agrupados por localidad</p>
                    </div>
                  )
                )}
              </div>

              {/* Paginación */}
              {viewMode === 'individual' && totalPages > 1 && (
                <div className="pagination">
                  <button 
                    className="pagination-btn"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    ← Anterior
                  </button>
                  
                  <span className="pagination-info">
                    Página {currentPage} de {totalPages}
                  </span>
                  
                  <button 
                    className="pagination-btn"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Siguiente →
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <aside className="map-panel">
          <div className="map-header">
            <h4>Mapa de Reportes</h4>
            <div className="map-stats">
              <span>{filteredReports.length} reportes visibles</span>
              {loading && <span className="loading-text">🔄 Actualizando...</span>}
            </div>
          </div>
          <iframe 
            title="mapa de reportes" 
            className="map-embed" 
            src={osmEmbedSrc(mapCenter.lat, mapCenter.lon)}
          ></iframe>
          <div className="map-legend">
            <div className="legend-item">
              <span className="legend-color alta"></span>
              <span>Alta severidad</span>
            </div>
            <div className="legend-item">
              <span className="legend-color media"></span>
              <span>Media severidad</span>
            </div>
            <div className="legend-item">
              <span className="legend-color baja"></span>
              <span>Baja severidad</span>
            </div>
          </div>
          
          {/* Información de búsqueda cercana en el mapa */}
          {busquedaCercana.activa && (
            <div className="cercana-info">
              <div className="cercana-badge">
                🔍 Búsqueda en radio de {busquedaCercana.radio}km
              </div>
              <div className="radio-controls">
                <label>Radio de búsqueda:</label>
                <select 
                  value={busquedaCercana.radio} 
                  onChange={e => setBusquedaCercana(prev => ({
                    ...prev, 
                    radio: Number(e.target.value)
                  }))}
                >
                  <option value={0.5}>0.5 km</option>
                  <option value={1}>1 km</option>
                  <option value={2}>2 km</option>
                  <option value={5}>5 km</option>
                </select>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* WELCOME MODAL */}
      {welcomeOpen && (
        <div className="welcome-backdrop">
          <div className="welcome-modal">
            <div className="welcome-logo">
              <img src={logoUrban} alt="UrbanFix Logo" style={{width:'80px', height:'80px'}} />
            </div>
            <div className="welcome-content">
              <h3> Bienvenido a Zona Reportes</h3>
              <p>Ahora puedes ver reportes agrupados por localidades de Bogotá y filtrar por severidad para identificar las zonas más críticas.</p>
              <div className="welcome-features">
                <div className="feature"> <strong>Vista agrupada</strong> por localidad</div>
                <div className="feature"><strong>Filtros avanzados</strong> por severidad</div>
                <div className="feature"> <strong>Mapa interactivo</strong> con todas las ubicaciones</div>
                <div className="feature"> <strong>Búsqueda por proximidad</strong> y edición de reportes</div>
              </div>
            </div>
            <button className="close-x" onClick={() => setWelcomeOpen(false)}>×</button>
          </div>
        </div>
      )}

      {/* ADD REPORT MODAL */}
      {addOpen && (
        <div className="add-modal">
          <div className="sheet">
            <h3>📝 Nuevo Reporte</h3>
            <button className="close-x" onClick={closeAdd}>×</button>
            <form onSubmit={submitReport}>
              {/* Ubicación */}
              <div className="field location-field">
                <label> Ubicación *</label>
                <div className="location-input-group">
                  <input
                    value={newReport.location}
                    onChange={e => setNewReport(n => ({ ...n, location: e.target.value }))}
                    placeholder="Ej: Calle 123 #45-67, Chapinero"
                    className={!newReport.location ? 'error' : ''}
                  />
                  <button type="button" className="btn secondary locate-btn" onClick={locateMe}>
                     Mi ubicación
                  </button>
                </div>
                {newReport.localidad && (
                  <div className="localidad-detected">
                     Localidad detectada: <strong>{newReport.localidad}</strong>
                  </div>
                )}
                {!newReport.location && <div className="error-text">Este campo es obligatorio</div>}
              </div>

              {/* Severidad */}
              <div className="field">
                <label> Severidad *</label>
                <select
                  value={newReport.severity}
                  onChange={e => setNewReport(n => ({ ...n, severity: e.target.value }))}
                  className={!newReport.severity ? 'error' : ''}
                >
                  <option value="">Seleccione la severidad...</option>
                  <option>Alta</option>
                  <option>Media</option>
                  <option>Baja</option>
                </select>
                {!newReport.severity && <div className="error-text">Este campo es obligatorio</div>}
              </div>

              {/* Descripción */}
              <div className="field">
                <label>📝 Descripción *</label>
                <textarea
                  value={newReport.desc}
                  onChange={e => setNewReport(n => ({ ...n, desc: e.target.value }))}
                  rows={4}
                  placeholder="Describe el bache en detalle: tamaño, profundidad, condiciones del terreno..."
                  className={!newReport.desc ? 'error' : ''}
                />
                {!newReport.desc && <div className="error-text">Este campo es obligatorio</div>}
              </div>

              {/* Foto (Opcional) */}
              <div className="field">
                <label>📸 Foto (Opcional)</label>
                <div className="file-input-group">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                  />
                  {newReport.photo && (
                    <div className="file-selected">
                      <span>📷 {newReport.photo.name}</span>
                      <button type="button" className="clear-file-btn" onClick={clearPhoto}>
                        🗑️
                      </button>
                    </div>
                  )}
                </div>
                <div className="file-help-text">
                  Formatos: JPG, PNG, GIF (máx. 5MB)
                </div>
              </div>

              {/* Video (Obligatorio) */}
              <div className="field">
                <label>🎥 Video (Obligatorio) *</label>
                <div className="file-input-group">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoChange}
                    className={!newReport.video ? 'error' : ''}
                  />
                  {newReport.video && (
                    <div className="file-selected">
                      <span>🎬 {newReport.video.name}</span>
                      <button type="button" className="clear-file-btn" onClick={clearVideo}>
                        🗑️
                      </button>
                    </div>
                  )}
                </div>
                {!newReport.video && <div className="error-text">Debes subir un video del bache</div>}
                <div className="file-help-text">
                  Formatos: MP4, MOV, AVI (máx. 50MB) - Muestra el bache en video
                </div>
              </div>

              {/* Botones */}
              <div className="form-actions">
                <button type="button" className="btn secondary" onClick={closeAdd}>❌ Cancelar</button>
                <button 
                  type="submit" 
                  className="btn primary"
                  disabled={!newReport.location || !newReport.severity || !newReport.desc || !newReport.video}
                >
                  ✅ Enviar Reporte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT REPORT MODAL */}
      {editOpen && selectedReport && (
        <div className="add-modal">
          <div className="sheet">
            <h3>✏️ Editar Reporte #{selectedReport.id}</h3>
            <button className="close-x" onClick={closeEdit}>×</button>
            
            <div className="edit-form">
              <div className="field">
                <label>Severidad</label>
                <select
                  value={editForm.severity}
                  onChange={e => setEditForm(n => ({ ...n, severity: e.target.value }))}
                >
                  <option value="Alta">Alta</option>
                  <option value="Media">Media</option>
                  <option value="Baja">Baja</option>
                </select>
              </div>

              <div className="field">
                <label>Estado</label>
                <select
                  value={editForm.estado}
                  onChange={e => setEditForm(n => ({ ...n, estado: e.target.value }))}
                >
                  {estadosReporte.map(estado => (
                    <option key={estado} value={estado}>
                      {estado.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Agregar Comentario</label>
                <textarea
                  value={editForm.comentarios}
                  onChange={e => setEditForm(n => ({ ...n, comentarios: e.target.value }))}
                  rows={3}
                  placeholder="Agrega un comentario sobre el estado del reporte..."
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn secondary" onClick={closeEdit}>
                  ❌ Cancelar
                </button>
                <button 
                  type="button" 
                  className="btn primary"
                  onClick={submitEdit}
                >
                  💾 Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMMENT MODAL */}
      {commentOpen && selectedReportForComment && (
        <div className="add-modal">
          <div className="sheet">
            <h3>💬 Comentarios - Reporte #{selectedReportForComment.id}</h3>
            <button className="close-x" onClick={closeComment}>×</button>
            
            <div className="comment-form">
              <div className="field">
                <label>Agregar comentario</label>
                <textarea
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  rows={4}
                  placeholder="Comparte tu experiencia sobre este bache: ¿Lo has visto? ¿Está reparado? ¿Es peligroso?"
                />
              </div>

              {/* Mostrar comentarios existentes */}
              {(selectedReportForComment.comentarios && selectedReportForComment.comentarios.length > 0) ? (
                <div className="existing-comments">
                  <h4>Comentarios existentes:</h4>
                  {selectedReportForComment.comentarios.map((comentario, index) => (
                    <div key={index} className="comentario usuario">
                      <strong>{comentario.usuario}:</strong> {comentario.comentario}
                      <div className="comentario-fecha">
                        {new Date(comentario.fecha).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-comments">
                  <p>📝 Sé el primero en comentar sobre este reporte</p>
                </div>
              )}

              <div className="form-actions">
                <button type="button" className="btn secondary" onClick={closeComment}>
                  ❌ Cancelar
                </button>
                <button 
                  type="button" 
                  className="btn primary"
                  onClick={submitComment}
                  disabled={!newComment.trim()}
                >
                  💾 Publicar Comentario
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {detailOpen && selectedReportDetail && (
        <div className="add-modal">
          <div className="sheet detail-sheet">
            <h3>👁️ Detalles del Reporte #{selectedReportDetail.id}</h3>
            <button className="close-x" onClick={closeDetail}>×</button>
            
            <div className="detail-content">
              {/* Información principal */}
              <div className="detail-section">
                <h4>📋 Información General</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <strong>Ubicación:</strong>
                    <span>{selectedReportDetail.location}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Localidad:</strong>
                    <span>{selectedReportDetail.localidad}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Severidad:</strong>
                    <span className={`severity-badge ${selectedReportDetail.severity?.toLowerCase()}`}>
                      {selectedReportDetail.severity}
                    </span>
                  </div>
                  <div className="detail-item">
                    <strong>Estado:</strong>
                    <span className={`estado-badge ${selectedReportDetail.estado}`}>
                      {selectedReportDetail.estado?.replace('_', ' ') || 'pendiente'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <strong>Reportado por:</strong>
                    <span>{selectedReportDetail.usuario}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Fecha:</strong>
                    <span>{new Date(selectedReportDetail.fecha).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Descripción */}
              <div className="detail-section">
                <h4>📝 Descripción</h4>
                <div className="desc-text">
                  {selectedReportDetail.desc}
                </div>
              </div>

              {/* Multimedia */}
              <div className="detail-section">
                <h4>📸 Multimedia</h4>
                <div className="media-gallery">
                  {selectedReportDetail.img && (
                    <div className="media-item">
                      <h5>📷 Foto del reporte</h5>
                      <img 
                        src={selectedReportDetail.img} 
                        alt="Foto del reporte" 
                        className="detail-media"
                        onClick={() => window.open(selectedReportDetail.img, '_blank')}
                      />
                      <button 
                        className="btn secondary small"
                        onClick={() => window.open(selectedReportDetail.img, '_blank')}
                      >
                        🔍 Ver imagen completa
                      </button>
                    </div>
                  )}
                  
                  {selectedReportDetail.video && (
                    <div className="media-item">
                      <h5>🎥 Video del reporte</h5>
                      <video 
                        controls 
                        className="detail-media"
                      >
                        <source src={selectedReportDetail.video} type="video/mp4" />
                        Tu navegador no soporta el video.
                      </video>
                      <button 
                        className="btn secondary small"
                        onClick={() => window.open(selectedReportDetail.video, '_blank')}
                      >
                        🔗 Abrir video en nueva pestaña
                      </button>
                    </div>
                  )}
                  
                  {!selectedReportDetail.img && !selectedReportDetail.video && (
                    <div className="no-media">
                      <div className="no-media-icon">📷</div>
                      <p>No hay multimedia disponible para este reporte</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Coordenadas y mapa */}
              {selectedReportDetail.coords && (
                <div className="detail-section">
                  <h4>📍 Ubicación en Mapa</h4>
                  <div className="coords-info">
                    <strong>Coordenadas:</strong> 
                    Lat: {selectedReportDetail.coords.lat.toFixed(6)}, 
                    Lon: {selectedReportDetail.coords.lon.toFixed(6)}
                  </div>
                  <div className="detail-map">
                    <iframe 
                      title={`mapa-detalle-${selectedReportDetail.id}`}
                      className="map-embed"
                      src={osmEmbedSrc(selectedReportDetail.coords.lat, selectedReportDetail.coords.lon)}
                    ></iframe>
                  </div>
                  <div className="map-actions">
                    <button 
                      className="btn secondary"
                      onClick={() => openInOSM(selectedReportDetail.coords.lat, selectedReportDetail.coords.lon)}
                    >
                      🗺️ Abrir en OpenStreetMap
                    </button>
                    <button 
                      className="btn secondary"
                      onClick={() => {
                        setMapCenter(selectedReportDetail.coords);
                        closeDetail();
                      }}
                    >
                      📍 Centrar en mapa principal
                    </button>
                  </div>
                </div>
              )}

              {/* Comentarios */}
              <div className="detail-section">
                <h4>💬 Comentarios</h4>
                {(selectedReportDetail.comentarios && selectedReportDetail.comentarios.length > 0) ? (
                  <div className="comments-list">
                    {selectedReportDetail.comentarios.map((comentario, index) => (
                      <div key={index} className="comment-item user">
                        <div className="comment-header">
                          <strong>👤 {comentario.usuario}</strong>
                          <span className="comment-date">
                            {new Date(comentario.fecha).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="comment-text">{comentario.comentario}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-comments">
                    <p>📝 No hay comentarios para este reporte</p>
                  </div>
                )}
                
                <div className="comment-actions">
                  <button 
                    className="btn primary"
                    onClick={() => {
                      closeDetail();
                      openComment(selectedReportDetail);
                    }}
                  >
                    💬 Agregar comentario
                  </button>
                </div>
              </div>
            </div>

            {/* Acciones del modal */}
            <div className="detail-actions">
              <button className="btn secondary" onClick={closeDetail}>
                ❌ Cerrar
              </button>
              {userRoles.administrador.includes('editar') && (
                <button 
                  className="btn primary"
                  onClick={() => {
                    closeDetail();
                    openEdit(selectedReportDetail);
                  }}
                >
                  ✏️ Editar reporte
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      
      {settingsOpen && (
        <div className="add-modal">
          <div className="sheet settings-sheet">
            <h3>⚙️ Ajustes de Usuario</h3>
            <button className="close-x" onClick={() => setSettingsOpen(false)}>×</button>
            
            <div className="settings-content">
              
              {/* Sección: Apariencia */}
              <div className="settings-section">
                <h4>🎨 Apariencia</h4>
                
                <div className="setting-item">
                  <label>Tema de la aplicación</label>
                  <div className="theme-options">
                    <div 
                      className={`theme-option ${settings.tema === 'claro' ? 'active' : ''}`}
                      onClick={() => setSettings(s => ({...s, tema: 'claro'}))}
                    >
                      <span className="theme-icon">🌞</span>
                      <div>Claro</div>
                    </div>
                    <div 
                      className={`theme-option ${settings.tema === 'oscuro' ? 'active' : ''}`}
                      onClick={() => setSettings(s => ({...s, tema: 'oscuro'}))}
                    >
                      <span className="theme-icon">🌙</span>
                      <div>Oscuro</div>
                    </div>
                    <div 
                      className={`theme-option ${settings.tema === 'auto' ? 'active' : ''}`}
                      onClick={() => setSettings(s => ({...s, tema: 'auto'}))}
                    >
                      <span className="theme-icon">⚡</span>
                      <div>Automático</div>
                    </div>
                  </div>
                </div>
                
                <div className="setting-item">
                  <label>Densidad de visualización</label>
                  <select 
                    value={settings.densidadReportes}
                    onChange={e => setSettings(s => ({...s, densidadReportes: e.target.value}))}
                  >
                    <option value="compacta">Compacta (más elementos)</option>
                    <option value="normal">Normal</option>
                    <option value="espaciada">Espaciada (mejor legibilidad)</option>
                  </select>
                </div>

                <div className="setting-item">
                  <label>Tamaño de fuente</label>
                  <select 
                    value={settings.fontSize}
                    onChange={e => setSettings(s => ({...s, fontSize: e.target.value}))}
                  >
                    <option value="pequeno">Pequeño</option>
                    <option value="normal">Normal</option>
                    <option value="grande">Grande</option>
                  </select>
                </div>

                <div className="setting-item checkbox">
                  <label>
                    <input 
                      type="checkbox" 
                      checked={settings.highContrast}
                      onChange={e => setSettings(s => ({...s, highContrast: e.target.checked}))}
                    />
                    Alto contraste (mejor accesibilidad)
                  </label>
                </div>
              </div>

              {/* Sección: Mapa */}
              <div className="settings-section">
                <h4>🗺️ Configuración del Mapa</h4>
                
                <div className="setting-item">
                  <label>Tipo de mapa predeterminado</label>
                  <select 
                    value={settings.tipoMapa}
                    onChange={e => setSettings(s => ({...s, tipoMapa: e.target.value}))}
                  >
                    <option value="standard">Mapa estándar</option>
                    <option value="satellite">Vista satélite</option>
                    <option value="terrain">Relieve terrestre</option>
                  </select>
                </div>
                
                <div className="setting-item checkbox">
                  <label>
                    <input 
                      type="checkbox" 
                      checked={settings.mostrarHeatmap}
                      onChange={e => setSettings(s => ({...s, mostrarHeatmap: e.target.checked}))}
                    />
                    Mostrar mapa de calor de reportes
                  </label>
                </div>
                
                <div className="setting-item">
                  <label>Radio de búsqueda predeterminado</label>
                  <select 
                    value={settings.radioBusquedaDefault}
                    onChange={e => setSettings(s => ({...s, radioBusquedaDefault: Number(e.target.value)}))}
                  >
                    <option value={0.5}>0.5 km</option>
                    <option value={1}>1 km</option>
                    <option value={2}>2 km</option>
                    <option value={5}>5 km</option>
                  </select>
                </div>
              </div>

              {/* Sección: Notificaciones */}
              <div className="settings-section">
                <h4>🔔 Notificaciones</h4>
                
                <div className="setting-item checkbox">
                  <label>
                    <input 
                      type="checkbox" 
                      checked={settings.notificacionesPush}
                      onChange={e => setSettings(s => ({...s, notificacionesPush: e.target.checked}))}
                    />
                    Notificaciones push en el navegador
                  </label>
                </div>
                
                <div className="setting-item checkbox">
                  <label>
                    <input 
                      type="checkbox" 
                      checked={settings.notificacionesEmail}
                      onChange={e => setSettings(s => ({...s, notificacionesEmail: e.target.checked}))}
                    />
                    Notificaciones por correo electrónico
                  </label>
                </div>
                
                <div className="notifications-subsettings">
                  <h5>Tipos de notificaciones:</h5>
                  
                  <div className="setting-item checkbox">
                    <label>
                      <input 
                        type="checkbox" 
                        checked={settings.notifNuevosReportes}
                        onChange={e => setSettings(s => ({...s, notifNuevosReportes: e.target.checked}))}
                      />
                      Nuevos reportes en mi zona
                    </label>
                  </div>
                  
                  <div className="setting-item checkbox">
                    <label>
                      <input 
                        type="checkbox" 
                        checked={settings.notifComentarios}
                        onChange={e => setSettings(s => ({...s, notifComentarios: e.target.checked}))}
                      />
                      Comentarios en mis reportes
                    </label>
                  </div>
                  
                  <div className="setting-item checkbox">
                    <label>
                      <input 
                        type="checkbox" 
                        checked={settings.notifCambiosEstado}
                        onChange={e => setSettings(s => ({...s, notifCambiosEstado: e.target.checked}))}
                      />
                      Cambios de estado en reportes seguidos
                    </label>
                  </div>
                  
                  <div className="setting-item checkbox">
                    <label>
                      <input 
                        type="checkbox" 
                        checked={settings.notifReportesCercanos}
                        onChange={e => setSettings(s => ({...s, notifReportesCercanos: e.target.checked}))}
                      />
                      Reportes cercanos a mi ubicación
                    </label>
                  </div>
                </div>
              </div>

              {/* Sección: Reportes */}
              <div className="settings-section">
                <h4>📝 Preferencias de Reporte</h4>
                
                <div className="setting-item checkbox">
                  <label>
                    <input 
                      type="checkbox" 
                      checked={settings.recordatorioVideo}
                      onChange={e => setSettings(s => ({...s, recordatorioVideo: e.target.checked}))}
                    />
                    Recordatorio de video obligatorio
                  </label>
                </div>

                <div className="setting-item checkbox">
                  <label>
                    <input 
                      type="checkbox" 
                      checked={settings.validacionUbicacion}
                      onChange={e => setSettings(s => ({...s, validacionUbicacion: e.target.checked}))}
                    />
                    Validación automática de ubicación
                  </label>
                </div>

                <div className="setting-item checkbox">
                  <label>
                    <input 
                      type="checkbox" 
                      checked={settings.sugerirLocalidad}
                      onChange={e => setSettings(s => ({...s, sugerirLocalidad: e.target.checked}))}
                    />
                    Sugerir localidad automáticamente
                  </label>
                </div>
              </div>

              {/* Sección: Privacidad */}
              <div className="settings-section">
                <h4>🔒 Privacidad</h4>
                
                <div className="setting-item checkbox">
                  <label>
                    <input 
                      type="checkbox" 
                      checked={settings.compartirUbicacion}
                      onChange={e => setSettings(s => ({...s, compartirUbicacion: e.target.checked}))}
                    />
                    Compartir mi ubicación para reportes cercanos
                  </label>
                </div>
                
                <div className="setting-item checkbox">
                  <label>
                    <input 
                      type="checkbox" 
                      checked={settings.perfilPublico}
                      onChange={e => setSettings(s => ({...s, perfilPublico: e.target.checked}))}
                    />
                    Perfil público (otros usuarios pueden ver mis reportes)
                  </label>
                </div>
                
                <div className="setting-item">
                  <div className="button-group">
                    <button className="btn secondary small">
                      📥 Exportar mis datos
                    </button>
                    <button className="btn secondary small">
                      🗑️ Solicitar eliminación de cuenta
                    </button>
                  </div>
                </div>
              </div>

              {/* Sección: Avanzados */}
              <div className="settings-section">
                <h4>⚡ Avanzados</h4>
                
                <div className="setting-item">
                  <label>Calidad de subida de multimedia</label>
                  <select>
                    <option value="alta">Alta calidad (más datos)</option>
                    <option value="media">Calidad media</option>
                    <option value="baja">Baja calidad (ahorro de datos)</option>
                  </select>
                </div>
                
                <div className="setting-item">
                  <label>Idioma de la aplicación</label>
                  <select defaultValue="es">
                    <option value="es">Español</option>
                    <option value="en">English</option>
                  </select>
                </div>
                
                <div className="setting-item">
                  <button 
                    className="btn secondary small"
                    onClick={() => {
                      localStorage.clear();
                      alert('✅ Cache limpiado. La página se recargará.');
                      setTimeout(() => window.location.reload(), 1000);
                    }}
                  >
                    🧹 Limpiar cache y recargar
                  </button>
                </div>
              </div>

            </div>

            <div className="settings-actions">
              <button 
                className="btn secondary"
                onClick={() => setSettingsOpen(false)}
              >
                ❌ Cancelar
              </button>
              <button 
                className="btn primary"
                onClick={() => {
                  // Guardar ajustes en localStorage
                  localStorage.setItem('urbanfix-settings', JSON.stringify(settings));
                  
                  // Aplicar tema inmediatamente
                  if (settings.tema === 'oscuro') {
                    document.documentElement.setAttribute('data-theme', 'dark');
                  } else if (settings.tema === 'claro') {
                    document.documentElement.setAttribute('data-theme', 'light');
                  } else {
                    // Modo automático
                    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                      document.documentElement.setAttribute('data-theme', 'dark');
                    } else {
                      document.documentElement.setAttribute('data-theme', 'light');
                    }
                  }
                  
                  alert('✅ Ajustes guardados correctamente');
                  setSettingsOpen(false);
                }}
              >
                💾 Guardar Ajustes
              </button>
              <button 
                className="btn secondary"
                onClick={() => {
                  // Restaurar ajustes por defecto
                  const defaultSettings = {
                    tema: 'auto',
                    densidadReportes: 'normal',
                    notificacionesPush: true,
                    notificacionesEmail: false,
                    tipoMapa: 'standard',
                    mostrarHeatmap: false,
                    radioBusquedaDefault: 1,
                    compartirUbicacion: true,
                    perfilPublico: false,
                    notifNuevosReportes: true,
                    notifComentarios: true,
                    notifCambiosEstado: true,
                    notifReportesCercanos: true,
                    recordatorioVideo: true,
                    validacionUbicacion: true,
                    sugerirLocalidad: true,
                    fontSize: 'normal',
                    highContrast: false
                  };
                  setSettings(defaultSettings);
                }}
              >
                🔄 Restaurar por defecto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔔 COMPONENTE DE NOTIFICACIONES */}
      <Notifications
        userId={user.id}
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        onNotificationClick={(notification) => {
          // Navegar al reporte cuando se hace clic en una notificación
          if (notification.id_reporte) {
            const report = reports.find(r => r.id === notification.id_reporte);
            if (report?.coords) {
              setMapCenter(report.coords);
            }
          }
        }}
      />
    </div>
  );
}