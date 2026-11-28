// BidVelocity Client Authentication & Session Manager
// Supports session-isolated storage so multiple tabs/windows can run distinct users simultaneously!

const TOKEN_KEY = 'bv_auth_token';
const USER_KEY = 'bv_auth_user';

export const authStorage = {
  getToken: () => {
    return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || null;
  },

  setToken: (token, persist = false) => {
    sessionStorage.setItem(TOKEN_KEY, token);
    if (persist) {
      localStorage.setItem(TOKEN_KEY, token);
    }
  },

  getUser: () => {
    const raw = sessionStorage.getItem(USER_KEY) || localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  setUser: (user, persist = false) => {
    const str = JSON.stringify(user);
    sessionStorage.setItem(USER_KEY, str);
    if (persist) {
      localStorage.setItem(USER_KEY, str);
    }
  },

  clear: () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
};

export async function authFetch(url, options = {}) {
  const token = authStorage.getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers
  });

  return res;
}
