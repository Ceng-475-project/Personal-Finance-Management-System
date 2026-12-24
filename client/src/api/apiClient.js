/**
 * Small fetch wrapper for the Express API:
 * adds the JWT token, parses JSON and throws errors with a readable message.
 */
const TOKEN_KEY = 'fintrack_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(method, url, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = tokenStorage.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${url}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Expired or invalid session: remove the token and go back to the login page.
    if (res.status === 401 && token && !url.startsWith('/auth/login')) {
      tokenStorage.clear();
      window.location.reload(); // sayfa yenilenir, token olmadığı için giriş ekranı gelir
    }
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

const api = {
  get: (url) => request('GET', url),
  post: (url, body) => request('POST', url, body),
  put: (url, body) => request('PUT', url, body),
  patch: (url, body) => request('PATCH', url, body),
  delete: (url) => request('DELETE', url),
};

export default api;
