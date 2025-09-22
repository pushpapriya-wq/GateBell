import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import dataService from '../../services/dataService';
import './Notifications.css';

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');

  const loadNotifications = useCallback(() => {
    const userNotifications = dataService.getNotificationsByUser(user.id);
    setNotifications(userNotifications);
  }, [user.id]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markAsRead = (notificationId) => {
    dataService.markNotificationAsRead(notificationId);
    loadNotifications();
  };

  const markAllAsRead = () => {
    notifications.forEach(notification => {
      if (!notification.isRead) {
        dataService.markNotificationAsRead(notification.id);
      }
    });
    loadNotifications();
  };

  const getFilteredNotifications = () => {
    if (filter === 'all') return notifications;
    if (filter === 'unread') return notifications.filter(n => !n.isRead);
    return notifications.filter(n => n.type === filter);
  };

  const getNotificationIcon = (type) => {
    const icons = {
      entry_request: '📝',
      entry_approved: '✅',
      entry_rejected: '❌',
      entry_verified: '🔍',
      system: '🔔',
      security: '🛡️'
    };
    return icons[type] || '🔔';
  };

  const getNotificationColor = (type) => {
    const colors = {
      entry_request: '#3498db',
      entry_approved: '#27ae60',
      entry_rejected: '#e74c3c',
      entry_verified: '#f39c12',
      system: '#9b59b6',
      security: '#34495e'
    };
    return colors[type] || '#3498db';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="notifications">
      <div className="notifications-header">
        <h2>Notifications</h2>
        <div className="header-actions">
          {unreadCount > 0 && (
            <button 
              className="mark-all-read-btn"
              onClick={markAllAsRead}
            >
              Mark All Read
            </button>
          )}
          <div className="unread-count">
            {unreadCount > 0 && (
              <span className="unread-badge">{unreadCount}</span>
            )}
          </div>
        </div>
      </div>

      <div className="notifications-controls">
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
            onClick={() => setFilter('unread')}
          >
            Unread
          </button>
          <button
            className={`filter-btn ${filter === 'entry_request' ? 'active' : ''}`}
            onClick={() => setFilter('entry_request')}
          >
            Entry Requests
          </button>
          <button
            className={`filter-btn ${filter === 'system' ? 'active' : ''}`}
            onClick={() => setFilter('system')}
          >
            System
          </button>
        </div>
      </div>

      <div className="notifications-list">
        {getFilteredNotifications().length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔔</div>
            <h3>No notifications</h3>
            <p>You're all caught up! No new notifications.</p>
          </div>
        ) : (
          getFilteredNotifications().map(notification => (
            <div 
              key={notification.id} 
              className={`notification-card ${!notification.isRead ? 'unread' : ''}`}
              onClick={() => markAsRead(notification.id)}
            >
              <div className="notification-icon">
                <span 
                  className="icon"
                  style={{ color: getNotificationColor(notification.type) }}
                >
                  {getNotificationIcon(notification.type)}
                </span>
              </div>
              
              <div className="notification-content">
                <div className="notification-header">
                  <h4 className="notification-title">{notification.title}</h4>
                  <span className="notification-time">
                    {formatDate(notification.createdAt)}
                  </span>
                </div>
                
                <p className="notification-message">{notification.message}</p>
                
                {notification.priority === 'high' && (
                  <span className="priority-badge high">High Priority</span>
                )}
                
                {notification.priority === 'medium' && (
                  <span className="priority-badge medium">Medium Priority</span>
                )}
              </div>
              
              {!notification.isRead && (
                <div className="unread-indicator"></div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
