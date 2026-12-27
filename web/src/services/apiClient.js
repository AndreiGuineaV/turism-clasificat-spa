export class ApiError extends Error {
  constructor(message, { status = 0, details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest(
  path,
  { method = 'GET', headers = {}, body, fetchImpl = fetch } = {},
) {
  const baseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;

  let response;
  try {
    response = await fetchImpl(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...headers,
      },
      body,
    });
  } catch {
    throw new ApiError('Nu s-a putut stabili conexiunea cu serverul API.', { status: 0 });
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(data?.error || `Eroare HTTP ${response.status}`, {
      status: response.status,
      details: data?.details ?? null,
    });
  }

  return data;
}

export function checkHealth(options = {}) {
  return apiRequest('/health', options);
}
