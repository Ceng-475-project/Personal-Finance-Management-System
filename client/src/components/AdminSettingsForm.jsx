/**
 * System settings form (visible to admins only).
 * Props: settings, onSave(payload)
 */
import { useEffect, useState } from 'react';
import Button from './Button.jsx';
import FormInput from './FormInput.jsx';

function AdminSettingsForm({ settings, onSave }) {
  const [form, setForm] = useState({
    default_currency: 'TRY',
    budget_warning_threshold: '80',
    bill_reminder_days: '3',
    registration_open: true,
    maintenance_mode: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setForm({
      default_currency: settings.default_currency || 'TRY',
      budget_warning_threshold: settings.budget_warning_threshold || '80',
      bill_reminder_days: settings.bill_reminder_days || '3',
      registration_open: settings.registration_open === 'true',
      maintenance_mode: settings.maintenance_mode === 'true',
    });
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave({
      ...form,
      budget_warning_threshold: Number(form.budget_warning_threshold),
      bill_reminder_days: Number(form.bill_reminder_days),
    });
    setSaving(false);
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3>System Settings</h3>
      <p className="text-muted" style={{ marginBottom: '1rem' }}>
        Global defaults applied across the platform.
      </p>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="set-currency">Default Currency</label>
          <select id="set-currency" value={form.default_currency} onChange={(e) => setForm({ ...form, default_currency: e.target.value })}>
            {['TRY', 'USD', 'EUR', 'GBP'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <FormInput
          label="Budget Warning Threshold (%)"
          name="budget_warning_threshold"
          type="number"
          min="10"
          max="100"
          value={form.budget_warning_threshold}
          onChange={(e) => setForm({ ...form, budget_warning_threshold: e.target.value })}
        />
      </div>

      <div className="form-row">
        <FormInput
          label="Bill Reminder Lead Time (days)"
          name="bill_reminder_days"
          type="number"
          min="1"
          max="30"
          value={form.bill_reminder_days}
          onChange={(e) => setForm({ ...form, bill_reminder_days: e.target.value })}
        />
        <div className="form-group checkbox-stack">
          <label className="checkbox-row">
            <input type="checkbox" checked={form.registration_open} onChange={(e) => setForm({ ...form, registration_open: e.target.checked })} />
            Allow new user registrations
          </label>
          <label className="checkbox-row">
            <input type="checkbox" checked={form.maintenance_mode} onChange={(e) => setForm({ ...form, maintenance_mode: e.target.checked })} />
            Maintenance mode (admin-only login)
          </label>
        </div>
      </div>

      <Button type="submit" loading={saving}>Save Settings</Button>
    </form>
  );
}

export default AdminSettingsForm;
