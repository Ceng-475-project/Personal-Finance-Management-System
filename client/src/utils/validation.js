/**
 * Client side validation (vanilla JavaScript).
 * Mirrors the server rules so users get instant feedback while typing.
 * Each function returns a translation key for the error, or null if valid.
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(value) {
  if (!value.trim()) return 'validation.emailRequired';
  if (!EMAIL_REGEX.test(value.trim())) return 'validation.emailInvalid';
  return null;
}

export function validatePassword(value) {
  if (!value) return 'validation.passwordRequired';
  if (value.length < 8) return 'validation.passwordShort';
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'validation.passwordWeak';
  return null;
}

export function validateName(value) {
  if (value.trim().length < 2) return 'validation.nameShort';
  return null;
}

/**
 * Calculates password strength from 0 (empty) to 4 (strong).
 * One point each for: length >= 8, upper+lower case, digit, symbol.
 */
export function getPasswordStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.max(score, 1);
}
