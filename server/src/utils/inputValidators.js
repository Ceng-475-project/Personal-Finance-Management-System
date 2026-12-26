/**
 * Input validation helpers (plain JavaScript, no library).
 * Each function returns an error message string, or null when valid.
 * The same rules are mirrored on the client for instant feedback,
 * but the server never trusts the client and always re-checks.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email) {
  if (!email || typeof email !== 'string') return 'Email is required';
  if (!EMAIL_REGEX.test(email.trim())) return 'Please enter a valid email address';
  return null;
}

/** Password rule: at least 8 characters, one letter and one digit. */
export function validatePassword(password) {
  if (!password || typeof password !== 'string') return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters long';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must contain at least one letter and one number';
  }
  return null;
}

export function validateName(name) {
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return 'Name must be at least 2 characters long';
  }
  if (name.trim().length > 50) return 'Name cannot be longer than 50 characters';
  return null;
}

/** True only for a real calendar date written as 'YYYY-MM-DD' (rejects e.g. 2026-02-30). */
export function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/**
 * Creates an Error carrying an HTTP status code.
 * Thrown errors are converted to JSON by the central error handler.
 */
export function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}
