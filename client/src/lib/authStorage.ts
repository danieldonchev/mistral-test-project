import type { User } from '../types';

const AUTH_STORAGE_KEY = 'task-manager.auth';

export interface StoredAuth {
  token: string;
  user: User;
}

export function saveAuth(auth: StoredAuth): void {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
}

export function loadAuth(): StoredAuth | null {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (raw === null) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (isStoredAuth(parsed)) {
      return parsed;
    }
  } catch {
    // Invalid stored data is removed below.
  }

  clearAuth();
  return null;
}

export function clearAuth(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function getToken(): string | null {
  return loadAuth()?.token ?? null;
}

function isStoredAuth(value: unknown): value is StoredAuth {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  if (typeof record.token !== 'string' || typeof record.user !== 'object' || record.user === null) {
    return false;
  }

  const user = record.user as Record<string, unknown>;
  return typeof user.id === 'number' && typeof user.email === 'string';
}
