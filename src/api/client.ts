export interface UserProfile {
  id: number;
  username: string;
  openingElo: number;
  tacticElo: number;
  points: number;
  streakDays: number;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  openingElo: number;
  tacticElo: number;
  points: number;
  combinedScore: number;
}

export async function apiRequest<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(path, { ...options, headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? 'Request failed');
  return body as T;
}

export function login(username: string, password: string, token?: string) {
  return apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  }, token);
}

export function register(username: string, password: string) {
  return apiRequest<{ token: string; user: UserProfile }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}
