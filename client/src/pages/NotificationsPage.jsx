/**
 * Bildirim merkezi: bütçe uyarıları, hedef aşamaları, fatura hatırlatmaları ve sistem
 * mesajları; tümü/okunmamış filtresi, okundu işaretleme ve silme.
 */
import { useCallback, useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import { useToast } from '../context/ToastContext.jsx';

// Bildirim türüne göre [ikon adı, renk sınıfı]
const TYPE_STYLES = {
  budget: ['warning', 'pill-warning'],
  goal: ['goals', 'pill-success'],
  bill: ['bills', 'pill-danger'],
  system: ['bell', 'pill-neutral'],
};

// Props: setUnreadCount(sayı) – menüdeki bildirim sayacını günceller
function NotificationsPage({ setUnreadCount }) {
  const toast = useToast();
  const [items, setItems] = useState(null); // null = yükleniyor
  const [filter, setFilter] = useState('all');

  const load = useCallback(() => {
    api
      .get('/notifications')
      .then((data) => {
        setItems(data.notifications);
        setUnreadCount(data.unreadCount);
      })
      .catch((err) => toast.error(err.message));
  }, [setUnreadCount, toast]);

  useEffect(load, [load]);

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      toast.success('All notifications marked as read.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (!items) return <p className="text-muted">Loading...</p>;

  const unreadCount = items.filter((n) => !n.is_read).length;
  const visible = filter === 'unread' ? items.filter((n) => !n.is_read) : items;

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h2>Notifications</h2>
          <p className="text-muted">Budget alerts, goal milestones and upcoming bill reminders.</p>
        </div>
        <Button variant="secondary" disabled={unreadCount === 0} onClick={markAllRead}>
          <Icon name="check" size={16} /> Mark all as read ({unreadCount})
        </Button>
      </div>

      <div className="period-tabs">
        {['all', 'unread'].map((tab) => (
          <button key={tab} className={`tab-btn ${filter === tab ? 'active' : ''}`} onClick={() => setFilter(tab)}>
            {tab === 'all' ? `All (${items.length})` : `Unread (${unreadCount})`}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card empty-state">
          <p className="text-muted">
            {filter === 'unread' ? 'No unread notifications. You are all caught up!' : 'No notifications yet.'}
          </p>
        </div>
      ) : (
        <div className="card table-card">
          <ul className="item-list notif-list">
            {visible.map((n) => (
              <li key={n.id} className={n.is_read ? '' : 'notif-unread'}>
                <span className={`cat-badge ${(TYPE_STYLES[n.type] || TYPE_STYLES.system)[1]}`}>
                  <Icon name={(TYPE_STYLES[n.type] || TYPE_STYLES.system)[0]} />
                </span>
                <div className="item-info">
                  <strong>{n.message}</strong>
                  <small className="text-muted">{n.type} · {n.created_at}</small>
                </div>
                <div className="nowrap">
                  {!n.is_read && (
                    <>
                      <Button variant="secondary" className="btn-sm" onClick={() => markRead(n.id)}>Mark read</Button>{' '}
                    </>
                  )}
                  <button className="icon-btn danger" title="Delete" aria-label="Delete notification" onClick={() => remove(n.id)}><Icon name="trash" size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;
