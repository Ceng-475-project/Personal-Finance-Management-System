/**
 * Notifications center: shows budget alerts, goal milestones, bill reminders and
 * system messages with All/Unread filtering, mark read, mark all read and delete.
 */
import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import { useToast } from '../context/ToastContext.jsx';

const TYPE_ICONS = { budget: '⚠️', goal: '🎯', bill: '🧾', system: '🔔' };

function NotificationsPage() {
  const toast = useToast();
  const { setUnreadCount } = useOutletContext();
  const [items, setItems] = useState(null); // null = loading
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
          ✔ Mark all read ({unreadCount})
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
        <div className="card">
          <ul className="item-list">
            {visible.map((n) => (
              <li key={n.id} className={n.is_read ? '' : 'notif-unread'}>
                <span className="cat-badge">{TYPE_ICONS[n.type] || '🔔'}</span>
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
                  <Button variant="danger" className="btn-sm" onClick={() => remove(n.id)}>Delete</Button>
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
