(function () {
  const API_BASE = 'http://localhost:8080/api';
  const STORAGE_KEY = 'crave.auth';
  let refreshPromise = null;

  function readAuth() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (error) {
      console.error('Unable to read stored authentication state.', error);
      return {};
    }
  }

  function saveAuth(auth) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
    window.dispatchEvent(new Event('crave:auth-change'));
  }

  function clearAuth() {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event('crave:auth-change'));
  }

  function parseRole(token) {
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(payload)).role || null;
    } catch (_) {
      return null;
    }
  }

  async function decodeResponse(response) {
    const text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (_) {
      return text;
    }
  }

  function messageFor(data, status) {
    if (data && typeof data === 'object') {
      if (data.error) return data.error;
      const fieldMessages = Object.values(data).filter(function (value) {
        return typeof value === 'string';
      });
      if (fieldMessages.length) return fieldMessages.join(' ');
      if (data.message) return data.message;
    }
    if (typeof data === 'string' && data.trim()) return data;
    if (status === 401) return 'Your session has expired. Please sign in again.';
    if (status === 403) return 'You do not have permission to perform this action.';
    return 'Request failed (' + status + '). Please try again.';
  }

  function refreshTokens() {
    if (!refreshPromise) {
      refreshPromise = (async function () {
        const auth = readAuth();
        if (!auth.refreshToken) return false;
        let response;
        try {
          response = await fetch(API_BASE + '/auth/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: auth.refreshToken })
          });
        } catch (error) {
          throw new Error('Cannot reach the Crave API. Confirm the backend is running on port 8080.');
        }
        const data = await decodeResponse(response);
        if (!response.ok) {
          clearAuth();
          return false;
        }
        saveAuth({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          role: parseRole(data.accessToken)
        });
        return true;
      })().finally(function () {
        refreshPromise = null;
      });
    }
    return refreshPromise;
  }

  async function request(path, options) {
    const settings = Object.assign({ method: 'GET', auth: true, retryAuth: true }, options || {});
    const headers = new Headers(settings.headers || {});
    const auth = readAuth();
    if (settings.body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    if (settings.auth && auth.accessToken) {
      headers.set('Authorization', 'Bearer ' + auth.accessToken);
    }
    let response;
    try {
      response = await fetch(API_BASE + path, {
        method: settings.method,
        headers: headers,
        body: settings.body === undefined ? undefined : JSON.stringify(settings.body)
      });
    } catch (error) {
      throw new Error('Cannot reach the Crave API. Confirm the backend is running on port 8080.');
    }
    let data = await decodeResponse(response);
    if ((response.status === 401 || response.status === 403) &&
        settings.auth && settings.retryAuth && path !== '/auth/refresh' && auth.refreshToken) {
      const refreshed = await refreshTokens();
      if (refreshed) return request(path, Object.assign({}, settings, { retryAuth: false }));
      if (response.status === 401) clearAuth();
    }
    if (!response.ok) throw new Error(messageFor(data, response.status));
    return data;
  }

  window.CraveApi = {
    getAuth: readAuth,
    getRole: function () { return readAuth().role || null; },
    isSignedIn: function () { return Boolean(readAuth().accessToken); },
    clearAuth: clearAuth,
    register: function (payload) {
      return request('/auth/register', { method: 'POST', auth: false, body: payload });
    },
    login: async function (payload) {
      const result = await request('/auth/login', { method: 'POST', auth: false, body: payload });
      saveAuth({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        role: parseRole(result.accessToken)
      });
      return result;
    },
    logout: async function () {
      const auth = readAuth();
      try {
        if (auth.refreshToken) {
          if (!await refreshTokens()) {
            throw new Error('The server could not revoke this session. Its local tokens have been cleared.');
          }
          const currentAuth = readAuth();
          await request('/auth/logout', {
            method: 'POST',
            body: { refreshToken: currentAuth.refreshToken },
            retryAuth: false
          });
        }
      } finally {
        clearAuth();
      }
    },
    getFoods: function () { return request('/foods'); },
    getFood: function (id) { return request('/foods/' + encodeURIComponent(id)); },
    createFood: function (payload) { return request('/foods', { method: 'POST', body: payload }); },
    updateFood: function (id, payload) {
      return request('/foods/' + encodeURIComponent(id), { method: 'PUT', body: payload });
    },
    deleteFood: function (id) {
      return request('/foods/' + encodeURIComponent(id), { method: 'DELETE' });
    },
    placeOrder: function (payload) { return request('/orders', { method: 'POST', body: payload }); },
    getMyOrders: function () { return request('/orders/my-orders'); },
    getOrders: function () { return request('/orders'); },
    getOrder: function (id) { return request('/orders/' + encodeURIComponent(id)); }
  };
})();
