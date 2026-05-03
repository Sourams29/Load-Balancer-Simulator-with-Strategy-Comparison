/**
 * API Service
 * Wrapper for all backend API calls
 */
const BASE_URL = "https://load-balancer-simulator-2.onrender.com";

async function request(path, options = {}) {
  const url = `${BASE_URL}/api${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  startSimulation: (config) =>
    request('/start-simulation', { method: 'POST', body: JSON.stringify(config) }),

  stopSimulation: () =>
    request('/stop-simulation', { method: 'POST' }),

  getStatus: () => request('/status'),

  getMetrics: () => request('/metrics'),
};
