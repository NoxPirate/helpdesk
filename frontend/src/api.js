const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const res = await fetch(url, { ...options, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const error = new Error(body.detail || body.message || `Request failed: ${res.status}`);
    error.status = res.status;
    error.body = body;
    throw error;
  }

  return res.json();
}

// ── Tickets API ──────────────────────────────────────────

export function createTicket(data) {
  return request('/api/tickets', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function fetchTickets({ status, search } = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (search) params.set('search', search);
  const qs = params.toString();
  return request(`/api/tickets${qs ? `?${qs}` : ''}`);
}

export function fetchTicket(ticketId) {
  return request(`/api/tickets/${ticketId}`);
}

export function updateTicket(ticketId, data) {
  return request(`/api/tickets/${ticketId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}
