const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const request = async (path, { method = 'GET', body } = {}) => {
  const token = localStorage.getItem('token');
  let response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body && { 'Content-Type': 'application/json' })
      },
      body: body && JSON.stringify(body)
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  // A sleeping or restarting server can answer with an HTML page instead of JSON.
  const data = await response.json().catch(() => null);
  if (response.ok && data) return data;
  if (response.status === 401 && token) window.dispatchEvent(new Event('session-ended'));
  throw new Error(data?.error || 'The server is not answering properly. Try again in a minute.');
};

const api = {
  register: (user) => request('/auth/register', { method: 'POST', body: user }),
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  getTransactions: (params = {}) => request(`/transactions?${new URLSearchParams(params)}`),
  getTransaction: (id) => request(`/transactions/${id}`),
  addTransaction: (entry) => request('/transactions', { method: 'POST', body: entry }),
  updateTransaction: (id, entry) => request(`/transactions/${id}`, { method: 'PUT', body: entry }),
  deleteTransaction: (id) => request(`/transactions/${id}`, { method: 'DELETE' }),
  getSMAForecast: () => request('/reports/sma-forecast')
};

export default api;
