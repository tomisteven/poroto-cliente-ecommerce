const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(
  /\/+$/,
  ''
);

export class ApiError extends Error {
  constructor(message, status, code, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const AUTH_PATHS_WITHOUT_REFRESH = new Set([
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/logout',
]);

let refreshPromise = null;

async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('No se pudo renovar la sesión.');
        }
        return response.json().catch(() => null);
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

async function readPayload(response) {
  try {
    return await response.json();
  } catch (error) {
    return null;
  }
}

export async function apiFetch(path, options = {}) {
  const { method = 'GET', body, headers, ...rest } = options;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const request = () =>
    fetch(`${API_URL}${path}`, {
      method,
      credentials: 'include',
      cache: 'no-store',
      headers: {
        ...(body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
      ...rest,
    });

  let response = await request();
  let payload = await readPayload(response);

  const canRefresh =
    response.status === 401 &&
    !AUTH_PATHS_WITHOUT_REFRESH.has(path) &&
    ['TOKEN_EXPIRED', 'UNAUTHENTICATED'].includes(payload?.code);

  if (canRefresh) {
    try {
      await refreshSession();
      response = await request();
      payload = await readPayload(response);
    } catch (error) {
      // Si el refresh falla, conservamos el 401 original para forzar el login.
    }
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message || 'No pudimos completar la operación.',
      response.status,
      payload?.code,
      payload?.details
    );
  }

  return payload?.data ?? payload;
}
