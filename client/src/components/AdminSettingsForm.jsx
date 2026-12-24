/**
 * AdminSettingsForm.jsx – sistem ayarları formu (sadece admin görür).
 * PROPS: settings, onSave(bilgi) (Promise döner)
 */
import React, { useState, useEffect } from 'react';
import Button from './Button.jsx';
import FormInput from './FormInput.jsx';

const AdminSettingsForm = (props) => {
  const [currency, setCurrency] = useState('TRY');
  const [threshold, setThreshold] = useState('80'); // bütçe uyarı yüzdesi
  const [reminderDays, setReminderDays] = useState('3'); // fatura hatırlatma günü
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(true);
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Ayarlar sunucudan gelince form doldurulur
  useEffect(() => {
    if (!props.settings) return;
    setCurrency(props.settings.default_currency || 'TRY');
    setThreshold(props.settings.budget_warning_threshold || '80');
    setReminderDays(props.settings.bill_reminder_days || '3');
    setIsRegistrationOpen(props.settings.registration_open === 'true'); // sunucu yazı olarak tutar
    setIsMaintenance(props.settings.maintenance_mode === 'true');
  }, [props.settings]);

  const currencyChangeHandler = (event) => setCurrency(event.target.value);
  const thresholdChangeHandler = (event) => setThreshold(event.target.value);
  const reminderChangeHandler = (event) => setReminderDays(event.target.value);
  // Onay kutusunda değer "value" değil "checked" ile okunur
  const registrationChangeHandler = (event) => setIsRegistrationOpen(event.target.checked);
  const maintenanceChangeHandler = (event) => setIsMaintenance(event.target.checked);

  const submitHandler = (event) => {
    event.preventDefault();
    setIsSaving(true);
    props
      .onSave({
        default_currency: currency,
        budget_warning_threshold: Number(threshold),
        bill_reminder_days: Number(reminderDays),
        registration_open: isRegistrationOpen,
        maintenance_mode: isMaintenance,
      })
      .finally(() => setIsSaving(false));
  };

  return (
    <form className="card" onSubmit={submitHandler}>
      <h3>System Settings</h3>
      <p className="text-muted settings-note">Global defaults applied across the platform.</p>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="set-currency">Default Currency</label>
          <select id="set-currency" value={currency} onChange={currencyChangeHandler}>
            <option value="TRY">TRY</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
        <FormInput label="Budget Warning Threshold (%)" name="budget_warning_threshold" type="number" min="10" max="100" value={threshold} onChange={thresholdChangeHandler} />
      </div>

      <div className="form-row">
        <FormInput label="Bill Reminder Lead Time (days)" name="bill_reminder_days" type="number" min="1" max="30" value={reminderDays} onChange={reminderChangeHandler} />
        <div className="form-group checkbox-stack">
          <label className="checkbox-row">
            <input type="checkbox" checked={isRegistrationOpen} onChange={registrationChangeHandler} />
            Allow new user registrations
          </label>
          <label className="checkbox-row">
            <input type="checkbox" checked={isMaintenance} onChange={maintenanceChangeHandler} />
            Maintenance mode (admin-only login)
          </label>
        </div>
      </div>

      <Button type="submit" loading={isSaving}>Save Settings</Button>
    </form>
  );
};

export default AdminSettingsForm;
