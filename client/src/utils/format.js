/**
 * Vanilla JavaScript formatting helpers for currency, dates and user initials.
 */

const LOCALE_MAP = { en: 'en-US', tr: 'tr-TR' };

/**
 * Formats a numeric amount according to the user's currency and active language.
 * Example: formatCurrency(1250.5, 'TRY', 'tr') -> "₺1.250,50"
 */
export function formatCurrency(amount, currency = 'TRY', language = 'en') {
  const locale = LOCALE_MAP[language] || 'en-US';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency || 'TRY',
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  } catch {
    return `${Number(amount || 0).toFixed(2)} ${currency || ''}`.trim();
  }
}

/**
 * Formats an ISO date string ('YYYY-MM-DD') into a readable short date.
 */
export function formatDate(isoDate, language = 'en') {
  if (!isoDate) return '';
  const locale = LOCALE_MAP[language] || 'en-US';
  // Parse as local date to avoid timezone off-by-one shifts.
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(y, m - 1, d));
}

/**
 * Returns how many calendar days remain until the given 'YYYY-MM-DD' date.
 * Negative values mean the date is in the past (overdue).
 */
export function daysUntil(isoDate) {
  if (!isoDate) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

/** Extracts up to 2 uppercase initials from a full name (e.g. "Demo User" -> "DU"). */
export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || '?';
}
