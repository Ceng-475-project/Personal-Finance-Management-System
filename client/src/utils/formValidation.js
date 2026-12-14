/**
 * Client side validation (vanilla JavaScript).
 * Same rules as the server. Each function returns an error message or null.
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateName(value) {
  return value.trim().length < 2 ? 'Name must be at least 2 characters' : null;
}

export function validateEmail(value) {
  if (!value.trim()) return 'Email is required';
  return EMAIL_REGEX.test(value.trim()) ? null : 'Please enter a valid email address';
}

export function validatePassword(value) {
  if (value.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Password must contain a letter and a number';
  return null;
}
