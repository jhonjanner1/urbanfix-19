// src/components/Notifications.js
import React, { useState, useEffect } from 'react';
import './Notifications.css';

const Notifications = ({ userId, isOpen, onClose, onNotificationClick }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // 🔔 Cargar notificaciones
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:4000/notificaciones/${userId}`);
      const data = await res.json();
      
      if (data.success) {
        setNotifications(data.data);
        const unread = data.data.filter(n => !n.leida).length;
        setUnreadCount(unread);
      }
    } catch (error) {
      console.error('Error al cargar notificaciones:', error);
    } finally {
      setLoading(false);
    }
  };

  // 🔔 Marcar como leída
  const markAsRead = async (notificationId) => {
    try {
      const res = await fetch(`http://localhost:4000/notificaciones/${notificationId}/leer`, {
        method: 'PUT'
      });
      
      if (res.ok) {
        setNotifications(prev => 
          prev.map(n => 
            n.id === notificationId ? { ...n, leida: true } : n
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error al marcar como leída:', error);
    }
  };

  // 🔔 Marcar todas como leídas
  const markAllAsRead = async () => {
    try {
      const res = await fetch(`http://localhost:4000/notificaciones/usuario/${userId}/leer-todas`, {
        method: 'PUT'
      });
      
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, leida: true })));
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error al marcar todas como leídas:', error);
    }
  };

  // 🔔 Manejar clic en notificación
  const handleNotificationClick = (notification) => {
    markAsRead(notification.id);
    
    if (onNotificationClick) {
      onNotificationClick(notification);
    }
  };

  // 🔔 Obtener ícono según tipo de notificación
  const getNotificationIcon = (tipo) => {
    const icons = {
      'nuevo_comentario': '💬',
      'estado_actualizado': '🔄',
      'reporte_creado': '✅',
      'nuevo_reporte': '📝',
      'reporte_resuelto': '🏁',
      'reporte_rechazado': '❌'
    };
    return icons[tipo] || '🔔';
  };

  // 🔔 Formatear fecha relativa
  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Ahora mismo';
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffHours < 24) return `Hace ${diffHours} h`;
    if (diffDays < 7) return `Hace ${diffDays} d`;
    
    return date.toLocaleDateString();
  };

  // 🔄 Cargar notificaciones cuando se abre el modal
  useEffect(() => {
    if (isOpen && userId) {
      fetchNotifications();
    }
  }, [isOpen, userId]);

  if (!isOpen) return null;

  return (
    <div className="notifications-overlay" onClick={onClose}>
      <div className="notifications-container" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="notifications-header">
          <div className="notifications-title">
            <h3>🔔 Notificaciones</h3>
            {unreadCount > 0 && (
              <span className="unread-badge">{unreadCount}</span>
            )}
          </div>
          
          <div className="notifications-actions">
            {unreadCount > 0 && (
              <button 
                className="btn-mark-all-read"
                onClick={markAllAsRead}
                title="Marcar todas como leídas"
              >
                Marcar todas leídas
              </button>
            )}
            <button 
              className="btn-close"
              onClick={onClose}
              title="Cerrar notificaciones"
            >
              ×
            </button>
          </div>
        </div>

        {/* Lista de notificaciones */}
        <div className="notifications-list">
          {loading ? (
            <div className="notifications-loading">
              <div className="loading-spinner"></div>
              <p>Cargando notificaciones...</p>
            </div>
          ) : notifications.length > 0 ? (
            notifications.map(notification => (
              <div
                key={notification.id}
                className={`notification-item ${!notification.leida ? 'unread' : ''}`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="notification-icon">
                  {getNotificationIcon(notification.tipo)}
                </div>
                
                <div className="notification-content">
                  <div className="notification-header">
                    <h4 className="notification-title">{notification.titulo}</h4>
                    <span className="notification-time">
                      {formatRelativeTime(notification.fecha_creado)}
                    </span>
                  </div>
                  
                  <p className="notification-message">{notification.mensaje}</p>
                  
                  {notification.reporte_ubicacion && (
                    <div className="notification-location">
                      📍 {notification.reporte_ubicacion}
                    </div>
                  )}
                </div>
                
                {!notification.leida && (
                  <div className="unread-indicator"></div>
                )}
              </div>
            ))
          ) : (
            <div className="notifications-empty">
              <div className="empty-icon">🔔</div>
              <h4>No tienes notificaciones</h4>
              <p>Te avisaremos cuando haya actividad en tus reportes</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="notifications-footer">
          <button 
            className="btn-refresh"
            onClick={fetchNotifications}
            disabled={loading}
          >
            {loading ? '🔄 Actualizando...' : '🔄 Actualizar'}
          </button>
          <span className="notifications-count">
            {notifications.length} notificaciones
          </span>
        </div>
      </div>
    </div>
  );
};

// 🔔 Componente de badge para notificaciones
export const NotificationBadge = ({ count }) => {
  if (!count || count === 0) return null;

  return (
    <div className="notification-badge">
      {count > 99 ? '99+' : count}
    </div>
  );
};

// 🔔 Hook personalizado para notificaciones
export const useNotifications = (userId) => {
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = async () => {
    try {
      const res = await fetch(`http://localhost:4000/notificaciones/${userId}/no-leidas`);
      const data = await res.json();
      
      if (data.success) {
        setUnreadCount(data.data.noLeidas);
      }
    } catch (error) {
      console.error('Error al cargar contador de notificaciones:', error);
    }
  };

  useEffect(() => {
    if (!userId) return;

    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    
    return () => clearInterval(interval);
  }, [userId]);

  return { unreadCount, refreshCount: fetchUnreadCount };
};

export default Notifications;