/**
 * Admin ve Moderatör paneli:
 *  - Overview: platform istatistikleri ve aylık işlem hacmi
 *  - Users: aktif/pasif yapma (admin + moderatör), rol değiştirme ve silme (sadece admin)
 *  - Settings: genel sistem ayarları (sadece admin)
 *  - Activity Log: sistemde yapılan işlemlerin kaydı
 */
import { useCallback, useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import StatCard from '../components/StatCard.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import AdminSettingsForm from '../components/AdminSettingsForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

function AdminPage() {
  const { user } = useAuth();
  const toast = useToast();
  // Moderatör ile admin yetkileri bu değişkene göre ayrılır
  const isAdmin = user.role === 'admin';

  const [tab, setTab] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [settings, setSettings] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Tüm panel verileri tek seferde yüklenir; ayarlar sadece admin için istenir
  const loadAll = useCallback(() => {
    const reqs = [api.get('/admin/analytics'), api.get('/admin/users'), api.get('/admin/logs')];
    if (isAdmin) reqs.push(api.get('/admin/settings'));

    Promise.all(reqs)
      .then(([aData, uData, lData, sData]) => {
        setAnalytics(aData);
        setUsers(uData.users);
        setLogs(lData.logs);
        if (sData) setSettings(sData.settings);
      })
      .catch((err) => toast.error(err.message));
  }, [isAdmin, toast]);

  useEffect(loadAll, [loadAll]);

  const toggleStatus = async (target) => {
    try {
      await api.patch(`/admin/users/${target.id}/status`, { is_active: !target.is_active });
      toast.success(`${target.name} is now ${target.is_active ? 'inactive' : 'active'}.`);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const changeRole = async (target, role) => {
    try {
      await api.patch(`/admin/users/${target.id}/role`, { role });
      toast.success(`Updated ${target.name}'s role to ${role}.`);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/admin/users/${deleteTarget.id}`);
      toast.success(`Deleted ${deleteTarget.email}.`);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
    setDeleteTarget(null);
  };

  const saveSettings = async (payload) => {
    try {
      const res = await api.put('/admin/settings', payload);
      setSettings(res.settings);
      toast.success('System settings saved.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (!analytics) return <p className="text-muted">Loading...</p>;

  const tabs = isAdmin ? ['overview', 'users', 'settings', 'logs'] : ['overview', 'users', 'logs'];

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h2>Admin Panel</h2>
          <p className="text-muted">
            Signed in as <strong>{user.role}</strong> — {isAdmin ? 'full system access' : 'user moderation & analytics'}.
          </p>
        </div>
      </div>

      <div className="period-tabs">
        {tabs.map((key) => (
          <button key={key} className={`tab-btn ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
            {key === 'logs' ? 'Activity Log' : key[0].toUpperCase() + key.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <section className="stat-grid">
            <StatCard title="Total Users" value={analytics.stats.totalUsers} subtitle={`${analytics.stats.activeUsers} active`} icon="users" />
            <StatCard title="Transactions" value={analytics.stats.totalTransactions} subtitle="Across all users" icon="activity" variant="success" />
            <StatCard title="Budgets & Goals" value={`${analytics.stats.totalBudgets} / ${analytics.stats.totalGoals}`} subtitle="Active tracking" icon="goals" />
            <StatCard title="Server Uptime" value={`${Math.floor(analytics.stats.uptimeSeconds / 60)}m`} subtitle={`${analytics.stats.totalBills} bills`} icon="shield" variant="warning" />
          </section>

          <div className="card table-card">
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Month</th><th className="text-right">Transactions</th><th className="text-right">Total Volume</th></tr>
                </thead>
                <tbody>
                  {analytics.monthlyTrend.map((m) => (
                    <tr key={m.month}>
                      <td><strong>{m.month}</strong></td>
                      <td className="text-right">{m.txCount}</td>
                      <td className="text-right">{m.totalVolume.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {tab === 'users' && (
        <div className="card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>User</th><th>Role</th><th>Status</th><th className="text-right">Transactions</th><th className="text-right">Actions</th></tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = u.id === user.id;
                  const canToggle = !isSelf && (isAdmin || u.role === 'user');
                  return (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.name}</strong>
                        <br />
                        <small className="text-muted">{u.email}</small>
                      </td>
                      <td>
                        {isAdmin && !isSelf ? (
                          <select className="inline-select" value={u.role} onChange={(e) => changeRole(u, e.target.value)}>
                            <option value="user">user</option>
                            <option value="moderator">moderator</option>
                            <option value="admin">admin</option>
                          </select>
                        ) : (
                          <span className={`role-badge role-${u.role}`}>{u.role}</span>
                        )}
                      </td>
                      <td>
                        <span className={`pill ${u.is_active ? 'pill-success' : 'pill-danger'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="text-right">{u.transaction_count}</td>
                      <td className="text-right nowrap">
                        {canToggle && (
                          <Button variant="secondary" className="btn-sm" onClick={() => toggleStatus(u)}>
                            {u.is_active ? 'Deactivate' : 'Activate'}
                          </Button>
                        )}{' '}
                        {isAdmin && !isSelf && (
                          <Button variant="danger" className="btn-sm" onClick={() => setDeleteTarget(u)}>Delete</Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'settings' && isAdmin && <AdminSettingsForm settings={settings} onSave={saveSettings} />}

      {tab === 'logs' && (
        <div className="card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Time</th><th>User</th><th>Action</th><th>Details</th></tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="nowrap"><small className="text-muted">{l.created_at}</small></td>
                    <td>{l.user_email || 'system'}</td>
                    <td><span className="pill pill-neutral">{l.action}</span></td>
                    <td>{l.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        danger
        title="Delete user?"
        message={`Permanently delete "${deleteTarget?.email}" and all of their financial data?`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AdminPage;
