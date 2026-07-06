import type {
  LoginDto,
  LoginResponse,
  StoredSession,
  UserProfile,
  VerifySessionResponse,
} from '../types/api';
import { apiFetch, ApiError } from './apiClient';

export async function loginRequest(dto: LoginDto): Promise<LoginResponse> {
  return apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export async function verifySessionRequest(
  accessToken: string,
): Promise<VerifySessionResponse> {
  return apiFetch<VerifySessionResponse>('/auth/verify-session', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function logoutRequest(accessToken: string): Promise<void> {
  await apiFetch<void>(
    '/auth/logout',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    },
    false,
  );
}

export async function fetchProfileRequest(): Promise<UserProfile> {
  return apiFetch<UserProfile>('/auth/profile', {}, true);
}

export function toStoredSession(response: LoginResponse): StoredSession {
  return {
    accessToken: response.access_token,
    expiresAt: Date.now() + response.expires_in * 1000,
    user: response.user,
  };
}

export { ApiError };
