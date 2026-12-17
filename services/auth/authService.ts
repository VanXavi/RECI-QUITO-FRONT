import {
  DEFAULT_USER,
  type QuitoSector,
  type UserLevel,
  type UserProfile,
} from '../../src/types/reciquito';
import { apiRequest, clearTokens, getRefreshToken, setTokens } from '../api/httpClient';

interface AuthTokensResponse {
  access_token?: string;
  accessToken?: string;
  refresh_token?: string;
  refreshToken?: string;
}

interface BackendProfileResponse {
  id?: string | number;
  avatarUrl?: string;
  avatar_url?: string;
  name?: string;
  fullName?: string;
  full_name?: string;
  email?: string;
  sector?: QuitoSector;
  ecoPoints?: number;
  eco_points?: number;
  points?: number;
  recycledKg?: number;
  recycled_kg?: number;
  petKg?: number;
  pet_kg?: number;
  aluminumKg?: number;
  aluminum_kg?: number;
  cardboardKg?: number;
  cardboard_kg?: number;
  drainsProtected?: number;
  drains_protected?: number;
  level?: UserLevel;
}

function extractTokens(raw: unknown): { access: string; refresh: string | null } {
  const obj = (raw ?? {}) as Record<string, unknown>;
  const dataObj = obj?.data as Record<string, unknown> | undefined;
  const candidates: Array<Record<string, unknown> | undefined> = [
    obj,
    dataObj,
    obj?.tokens as Record<string, unknown> | undefined,
    dataObj?.tokens as Record<string, unknown> | undefined,
    obj?.session as Record<string, unknown> | undefined,
    dataObj?.session as Record<string, unknown> | undefined,
  ];

  for (const c of candidates) {
    if (!c || typeof c !== 'object') continue;
    const access = (c.access_token ?? c.accessToken) as string | undefined;
    if (access) {
      const refresh = ((c.refresh_token ?? c.refreshToken) as string | undefined) ?? null;
      return { access, refresh };
    }
  }

  console.log('AUTH RAW RESPONSE:', JSON.stringify(raw));
  throw new Error('El servidor no devolvió un token de acceso válido.');
}

function mapBackendProfile(data: BackendProfileResponse, fallbackEmail: string): UserProfile {
  const rawFull = data.fullName ?? data.full_name ?? data.name ?? DEFAULT_USER.fullName;
  const firstName = data.name ?? (rawFull.split(/\s+/)[0] || DEFAULT_USER.name);

  return {
    ...DEFAULT_USER,
    id: data.id !== undefined ? String(data.id) : undefined,
    avatarUrl: data.avatarUrl ?? data.avatar_url,
    name: firstName,
    fullName: rawFull,
    email: data.email ?? fallbackEmail,
    sector: data.sector ?? DEFAULT_USER.sector,
    ecoPoints: data.ecoPoints ?? data.eco_points ?? data.points ?? 0,
    recycledKg: data.recycledKg ?? data.recycled_kg ?? 0,
    petKg: data.petKg ?? data.pet_kg ?? 0,
    aluminumKg: data.aluminumKg ?? data.aluminum_kg ?? 0,
    cardboardKg: data.cardboardKg ?? data.cardboard_kg ?? 0,
    drainsProtected: data.drainsProtected ?? data.drains_protected ?? 0,
    level: data.level ?? 'Semilla',
  };
}

export async function fetchUserProfile(fallbackEmail = ''): Promise<UserProfile> {
  const raw = await apiRequest<{ data?: BackendProfileResponse } & BackendProfileResponse>(
    '/user/profile',
    { method: 'GET' },
  );
  const profile = (raw?.data ?? raw) as BackendProfileResponse;
  return mapBackendProfile(profile, fallbackEmail);
}

export async function loginWithApi(email: string, password: string): Promise<UserProfile> {
  const res = await apiRequest<AuthTokensResponse>('/auth/login', {
    method: 'POST',
    skipAuth: true,
    body: { email: email.trim(), password },
  });
  const { access, refresh } = extractTokens(res);
  setTokens(access, refresh);
  return fetchUserProfile(email.trim());
}

export async function registerWithApi(payload: {
  fullName: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  sector?: QuitoSector;
}): Promise<UserProfile> {
  const res = await apiRequest<AuthTokensResponse>('/auth/register', {
    method: 'POST',
    skipAuth: true,
    body: {
      name: payload.fullName.trim(),
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      password: payload.password,
      password_confirmation: payload.passwordConfirmation,
      sector: payload.sector ?? 'La Carolina',
    },
  });
  const { access, refresh } = extractTokens(res);
  setTokens(access, refresh);
  return fetchUserProfile(payload.email.trim());
}

export async function logoutWithApi(): Promise<void> {
  const refresh = getRefreshToken();
  try {
    await apiRequest('/auth/logout', {
      method: 'POST',
      body: refresh ? { refresh_token: refresh } : undefined,
    });
  } catch {
    // Limpia la sesión local incluso si el servidor no responde
  } finally {
    clearTokens();
  }
}

export function inferUserFromLoginEmail(prev: UserProfile, email: string): UserProfile {
  const inferredName = email.split('@')[0]?.split('.')[0];
  const formattedName = inferredName
    ? inferredName.charAt(0).toUpperCase() + inferredName.slice(1)
    : DEFAULT_USER.name;
  const cleanFirst = formattedName.toLowerCase() === 'ivan' ? 'Iván' : formattedName;

  return {
    ...prev,
    email,
    name: cleanFirst,
    fullName: cleanFirst === 'Iván' ? 'Iván Sevilla' : `${cleanFirst} Quito`,
  };
}

export function applySignUpProfile(
  prev: UserProfile,
  payload: { name: string; fullName: string; email: string },
): UserProfile {
  return {
    ...prev,
    name: payload.name,
    fullName: payload.fullName,
    email: payload.email,
  };
}

export function applyUpdatedProfile(
  prev: UserProfile,
  payload: { fullName: string; email: string },
): UserProfile {
  const firstName = payload.fullName.split(/\s+/)[0] || prev.name;
  return {
    ...prev,
    name: firstName,
    fullName: payload.fullName,
    email: payload.email,
  };
}
