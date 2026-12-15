import { DEV_BYPASS_AUTH, EXPO_ENV } from './env';

export interface HttpRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuth?: boolean;
}

let accessToken: string | null = null;
let refreshToken: string | null = null;

export function setTokens(access: string | null, refresh?: string | null): void {
  accessToken = access;
  if (refresh !== undefined) {
    refreshToken = refresh;
  }
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function getRefreshToken(): string | null {
  return refreshToken;
}

export function clearTokens(): void {
  accessToken = null;
  refreshToken = null;
}

function buildUrl(path: string): string {
  const baseUrl = EXPO_ENV.apiBaseUrl.replace(/\/$/, '');
  return path.startsWith('http') ? path : `${baseUrl}${path}`;
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as {
      message?: string | string[];
      error?: string;
    };
    if (Array.isArray(data.message) && data.message.length > 0) {
      return data.message.join('\n');
    }
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error;
    }
  } catch {
    // Ignorado si la respuesta no es JSON
  }
  return `HTTP ${response.status}: ${response.statusText || 'Error de red'}`;
}

async function tryRefreshTokens(): Promise<boolean> {
  if (!refreshToken) return false;
  try {
    const res = await fetch(buildUrl('/auth/refresh'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) {
      if (!DEV_BYPASS_AUTH) clearTokens();
      return false;
    }
    const raw = (await res.json()) as Record<string, unknown>;
    const candidates = [
      raw,
      raw?.data as Record<string, unknown>,
      raw?.tokens as Record<string, unknown>,
      (raw?.data as Record<string, unknown>)?.tokens as Record<string, unknown>,
      raw?.session as Record<string, unknown>,
      (raw?.data as Record<string, unknown>)?.session as Record<string, unknown>,
    ].filter(Boolean);

    let nextAccess: string | null = null;
    let nextRefresh: string | null = refreshToken;
    for (const c of candidates) {
      const a = (c.access_token ?? c.accessToken) as string | undefined;
      if (a) {
        nextAccess = a;
        nextRefresh = ((c.refresh_token ?? c.refreshToken) as string | undefined) ?? refreshToken;
        break;
      }
    }
    if (!nextAccess) {
      if (!DEV_BYPASS_AUTH) clearTokens();
      return false;
    }
    setTokens(nextAccess, nextRefresh);
    return true;
  } catch {
    if (!DEV_BYPASS_AUTH) clearTokens();
    return false;
  }
}

export async function apiRequest<TResponse>(
  path: string,
  options: HttpRequestOptions = {},
): Promise<TResponse> {
  const url = buildUrl(path);
  const { body, headers, skipAuth = false, ...rest } = options;

  const makeHeaders = (): Record<string, string> => ({
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
    ...(!skipAuth && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...((headers as Record<string, string>) ?? {}),
  });

  const doFetch = () =>
    fetch(url, {
      ...rest,
      headers: makeHeaders(),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

  let response = await doFetch();

  if (response.status === 401 && !skipAuth && refreshToken) {
    const refreshed = await tryRefreshTokens();
    if (refreshed) {
      response = await doFetch();
    }
  }

  if (!response.ok) {
    const message = await extractErrorMessage(response);
    throw new Error(message);
  }

  const text = await response.text();
  if (!text) return undefined as TResponse;
  return JSON.parse(text) as TResponse;
}
