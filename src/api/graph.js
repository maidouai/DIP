const GRAPH_API_BASE = '/api/graph';

const parseResponse = async (response) => {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.message || `Request failed with status ${response.status}`);
  }

  return payload;
};

export const fetchGraphHealth = async () => {
  const response = await fetch(`${GRAPH_API_BASE}/health`);
  return parseResponse(response);
};

export const fetchGraphAuditItems = async (items) => {
  const response = await fetch(`${GRAPH_API_BASE}/audit-items`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ items }),
  });

  return parseResponse(response);
};
