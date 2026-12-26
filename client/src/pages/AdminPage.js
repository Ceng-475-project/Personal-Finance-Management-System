/**
 * AdminPage.js – Admin ve Moderatör paneli (rol bazlı yetki).
 *  - Overview : istatistikler
 *  - Users    : aktif/pasif yapma (admin + moderatör), rol değiştirme ve silme (sadece admin)
 *  - Settings : sistem ayarları (sadece admin)
 *  - Activity Log : yapılan işlemlerin kaydı
 */
import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import Button from '../components/UI/Button';
import StatCard from '../components/UI/StatCard';
import ConfirmModal from '../components/UI/ConfirmModal';
import AdminSettingsForm from '../components/Admin/AdminSettingsForm';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import './AdminPage.css';
import './ModeratorPage.css';

const AdminPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user.role === 'admin'; // admin ile moderatör yetkisi buradan ayrılır

  const [activeTab, setActiveTab] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [settings, setSettings] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);

  // ---------- VERİLERİ GETİR (GET) ----------
  const loadAll = () => {
    api
      .get('/admin/analytics')
      .then((data) => setAnalytics(data))
      .catch((error) => toast.error(error.message));

    api
      .get('/admin/users')
      .then((data) => setUsers(data.users))
      .catch((error) => toast.error(error.message));

    api
      .get('/admin/logs')
      .then((data) => setLogs(data.logs))
      .catch((error) => toast.error(error.message));

    // Ayarları sadece admin isteyebilir
    if (isAdmin) {
      api
        .get('/admin/settings')
        .then((data) => setSettings(data.settings))
        .catch((error) => toast.error(error.message));
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- AKTİF / PASİF YAP (PATCH) ----------
  const toggleStatusHandler = (target) => {
    api
      .patch(`/admin/users/${target.id}/status`, { is_active: !target.is_active })
      .then(() => {
        toast.success(`${target.name} is now ${target.is_active ? 'inactive' : 'active'}.`);
        loadAll();
      })
      .catch((error) => toast.error(error.message));
  };

  // ---------- ROL DEĞİŞTİR (PATCH) ----------
  const changeRoleHandler = (target, role) => {
    api
      .patch(`/admin/users/${target.id}/role`, { role })
      .then(() => {
        toast.success(`Updated ${target.name}'s role to ${role}.`);
        loadAll();
      })
      .catch((error) => toast.error(error.message));
  };

  // ---------- KULLANICI SİL (DELETE) ----------
  const deleteUserHandler = () => {
    api
      .delete(`/admin/users/${deletingUser.id}`)
      .then(() => {
        toast.success(`Deleted ${deletingUser.email}.`);
        loadAll();
      })
      .catch((error) => toast.error(error.message))
      .finally(() => setDeletingUser(null));
  };

  // ---------- AYARLARI KAYDET (PUT) ----------
  const saveSettingsHandler = (settingData) => {
    return api
      .put('/admin/settings', settingData)
      .then((data) => {
        setSettings(data.settings);
        toast.success('System settings saved.');
      })
      .catch((error) => toast.error(error.message));
  };

  if (!analytics) return <p className="text-muted">Loading...</p>;

  const stats = analytics.stats;
  const tabClass = (tab) => `tab-btn ${activeTab === tab ? 'active' : ''}`;

  return (
    <div className={`stack ${isAdmin ? 'admin-page' : 'moderator-page'}`}>
      <div className="page-header">
        <div>
          <h2>{isAdmin ? 'Admin Panel' : 'Moderator Panel'}</h2>
          <p className="text-muted">
            Signed in as <strong>{user.role}</strong> — {isAdmin ? 'full system access' : 'user moderation & analytics'}.
          </p>
        </div>
      </div>

      <div className="period-tabs">
        <button className={tabClass('overview')} onClick={() => setActiveTab('overview')}>Overview</button>
        <button className={tabClass('users')} onClick={() => setActiveTab('users')}>Users</button>
        {isAdmin && <button className={tabClass('settings')} onClick={() => setActiveTab('settings')}>Settings</button>}
        <button className={tabClass('logs')} onClick={() => setActiveTab('logs')}>Activity Log</button>
      </div>

      {activeTab === 'overview' && (
        <>
          <section className="stat-grid">
            <StatCard title="Total Users" value={stats.totalUsers} subtitle={`${stats.activeUsers} active`} icon="users" />
            <StatCard title="Transactions" value={stats.totalTransactions} subtitle="Across all users" icon="activity" variant="success" />
            <StatCard title="Budgets & Goals" value={`${stats.totalBudgets} / ${stats.totalGoals}`} subtitle="Active tracking" icon="goals" />
            <StatCard title="Server Uptime" value={`${Math.floor(stats.uptimeSeconds / 60)}m`} subtitle={`${stats.totalBills} bills`} icon="shield" variant="warning" />
          </section>

          <div className="card table-card">
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Month</th><th className="text-right">Transactions</th><th className="text-right">Total Income</th><th className="text-right">Total Expense</th></tr>
                </thead>
                <tbody>
                  {analytics.monthlyTrend.map((row) => (
                    <tr key={row.month}>
                      <td><strong>{row.month}</strong></td>
                      <td className="text-right">{row.txCount}</td>
                      {/* Bütün kullanıcıların o aydaki toplam geliri ve gideri */}
                      <td className="text-right nowrap amount-income">{formatCurrency(row.totalIncome, user.currency)}</td>
                      <td className="text-right nowrap amount-expense">{formatCurrency(row.totalExpense, user.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'users' && (
        <div className="card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>User</th><th>Role / Status</th>{isAdmin ? (
                  <><th className="text-right">Income</th><th className="text-right">Expense</th><th className="text-right">Balance</th></>
                ) : (
                  <th className="text-right">Transactions</th>
                )}<th className="text-right">Actions</th></tr>
              </thead>
              <tbody>
                {users.map((member) => {
                  const isSelf = member.id === user.id; // kendi hesabını değiştiremez
                  const canToggle = !isSelf && (isAdmin || member.role === 'user');
                  return (
                    <tr key={member.id}>
                      <td>
                        <strong>{member.name}</strong>
                        <br />
                        <small className="text-muted">{member.email}</small>
                      </td>
                      <td>
                        {isAdmin && !isSelf ? (
                          <select className="inline-select" value={member.role} onChange={(event) => changeRoleHandler(member, event.target.value)}>
                            <option value="user">user</option>
                            <option value="moderator">moderator</option>
                            <option value="admin">admin</option>
                          </select>
                        ) : (
                          <span className={`role-badge role-${member.role}`}>{member.role}</span>
                        )}
                        <br />
                        <span className={`pill ${member.is_active ? 'pill-success' : 'pill-danger'}`}>
                          {member.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      {/* Admin her kullanıcının toplam gelir, gider ve bakiyesini görür */}
                      {isAdmin ? (
                        <>
                          <td className="text-right nowrap amount-income">{formatCurrency(member.total_income, member.currency)}</td>
                          <td className="text-right nowrap amount-expense">{formatCurrency(member.total_expense, member.currency)}</td>
                          <td className="text-right nowrap"><strong>{formatCurrency(member.total_income - member.total_expense, member.currency)}</strong></td>
                        </>
                      ) : (
                        <td className="text-right">{member.transaction_count}</td>
                      )}
                      <td className="text-right">
                        {/* Butonlar alt alta durur, tablo ekrana sığar */}
                        <div className="row-actions">
                        {canToggle && (
                          <Button variant="secondary" className="btn-sm" onClick={() => toggleStatusHandler(member)}>
                            {member.is_active ? 'Deactivate' : 'Activate'}
                          </Button>
                        )}
                        {isAdmin && !isSelf && (
                          <Button variant="danger" className="btn-sm" onClick={() => setDeletingUser(member)}>Delete</Button>
                        )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'settings' && isAdmin && <AdminSettingsForm settings={settings} onSave={saveSettingsHandler} />}

      {activeTab === 'logs' && (
        <div className="card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Time</th><th>User</th><th>Action</th><th>Details</th></tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="nowrap"><small className="text-muted">{formatDateTime(log.created_at)}</small></td>
                    <td>{log.user_email || 'system'}</td>
                    <td><span className="pill pill-neutral">{log.action}</span></td>
                    <td>{log.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deletingUser)}
        danger
        title="Delete user?"
        message={`Permanently delete "${deletingUser ? deletingUser.email : ''}" and all of their financial data?`}
        confirmText="Delete"
        onConfirm={deleteUserHandler}
        onCancel={() => setDeletingUser(null)}
      />
    </div>
  );
};

export default AdminPage;
