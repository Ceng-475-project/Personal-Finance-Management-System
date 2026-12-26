/**
 * NotificationsPage.js – bildirim merkezi.
 *
 *  Listele          : GET    /notifications
 *  Okundu işaretle  : PATCH  /notifications/:id/read
 *  Hepsi okundu     : PATCH  /notifications/read-all
 *  Sil              : DELETE /notifications/:id
 *
 * PROPS: setUnreadCount(sayı) – menüdeki sayacı günceller
 */
import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import Button from '../components/UI/Button';
import Icon from '../components/UI/Icon';
import { useToast } from '../context/ToastContext';
import { formatDateTime } from '../utils/formatters';
import './NotificationsPage.css';

// Bildirim türüne göre ikon ve renk
const TYPE_STYLES = {
  budget: { icon: 'warning', className: 'pill-warning' },
  goal: { icon: 'goals', className: 'pill-success' },
  bill: { icon: 'bills', className: 'pill-danger' },
  system: { icon: 'bell', className: 'pill-neutral' },
};

const NotificationsPage = (props) => {
  const toast = useToast();
  const [notifications, setNotifications] = useState(null); // null = yükleniyor
  const [filter, setFilter] = useState('all'); // 'all' veya 'unread'

  // ---------- LİSTELE (GET) ----------
  const loadNotifications = () => {
    api
      .get('/notifications')
      .then((data) => {
        setNotifications(data.notifications);
        props.setUnreadCount(data.unreadCount);
      })
      .catch((error) => toast.error(error.message));
  };

  useEffect(() => {
    loadNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- OKUNDU (PATCH) ----------
  const markReadHandler = (id) => {
    api
      .patch(`/notifications/${id}/read`)
      .then(() => loadNotifications())
      .catch((error) => toast.error(error.message));
  };

  const markAllReadHandler = () => {
    api
      .patch('/notifications/read-all')
      .then(() => {
        toast.success('All notifications marked as read.');
        loadNotifications();
      })
      .catch((error) => toast.error(error.message));
  };

  // ---------- SİL (DELETE) ----------
  const deleteHandler = (id) => {
    api
      .delete(`/notifications/${id}`)
      .then(() => loadNotifications())
      .catch((error) => toast.error(error.message));
  };

  if (!notifications) return <p className="text-muted">Loading...</p>;

  const unreadList = notifications.filter((item) => !item.is_read);
  const visibleList = filter === 'unread' ? unreadList : notifications;

  return (
    <div className="stack notifications-page">
      <div className="page-header">
        <div>
          <h2>Notifications</h2>
          <p className="text-muted">Budget alerts, goal milestones and upcoming bill reminders.</p>
        </div>
        <Button variant="secondary" disabled={unreadList.length === 0} onClick={markAllReadHandler}>
          <Icon name="check" size={16} /> Mark all as read ({unreadList.length})
        </Button>
      </div>

      <div className="period-tabs">
        <button className={`tab-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All ({notifications.length})</button>
        <button className={`tab-btn ${filter === 'unread' ? 'active' : ''}`} onClick={() => setFilter('unread')}>Unread ({unreadList.length})</button>
      </div>

      {visibleList.length === 0 ? (
        <div className="card empty-state">
          <p className="text-muted">
            {filter === 'unread' ? 'No unread notifications. You are all caught up!' : 'No notifications yet.'}
          </p>
        </div>
      ) : (
        <div className="card table-card">
          <ul className="item-list notif-list">
            {visibleList.map((item) => {
              const style = TYPE_STYLES[item.type] || TYPE_STYLES.system;
              return (
                <li key={item.id} className={item.is_read ? '' : 'notif-unread'}>
                  <span className={`cat-badge ${style.className}`}><Icon name={style.icon} /></span>
                  <div className="item-info">
                    <strong>{item.message}</strong>
                    <small className="text-muted">{item.type} · {formatDateTime(item.created_at)}</small>
                  </div>
                  <div className="nowrap">
                    {!item.is_read && (
                      <>
                        <Button variant="secondary" className="btn-sm" onClick={() => markReadHandler(item.id)}>Mark read</Button>{' '}
                      </>
                    )}
                    <button className="icon-btn danger" title="Delete" aria-label="Delete notification" onClick={() => deleteHandler(item.id)}><Icon name="trash" size={16} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
