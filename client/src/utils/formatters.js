/** Small formatting helpers (vanilla JavaScript). */

/** 1250.5 -> "₺1,250.50" */
export function formatCurrency(amount, currency = 'TRY') {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).format(
      Number(amount) || 0
    );
  } catch {
    return `${Number(amount || 0).toFixed(2)} ${currency}`;
  }
}

/** '2026-12-14' -> 'Dec 14, 2026' (parsed as a local date to avoid timezone shifts). */
export function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
}

/**
 * Veritabanı saati UTC olarak tutar ('2026-12-26 18:04:21').
 * Sonuna Z eklenince tarayıcı onu yerel saate çevirir.
 */
export function formatDateTime(value) {
  if (!value) return '';
  return new Date(`${value.replace(' ', 'T')}Z`).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

/** Days until the given 'YYYY-MM-DD' date (negative = overdue). */
export function daysUntil(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((new Date(y, m - 1, d) - today) / 86400000);
}

/** "Demo User" -> "DU" */
export const getInitials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('') || '?';
