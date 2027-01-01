import { Platform } from 'react-native';
import { AdaptiveQuestionsResponse, AppState, BiomeType, StepModule } from './types';

function resolveApiBase(): string {
  if (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const { hostname, port, origin } = window.location;
    // In local Expo dev server (8081), point to local Express API on 3001;
    // When served directly by Express/Railway on any other port, use same origin.
    if ((hostname === 'localhost' || hostname === '127.0.0.1') && port === '8081') {
      return `http://${hostname}:3001`;
    }
    return origin;
  }
  return 'http://localhost:3001';
}

const API_BASE = resolveApiBase();

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {};
  if (init?.body) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { ...headers, ...(init?.headers as Record<string, string> | undefined) },
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(msg || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  getState: () => request<AppState>('/api/state'),
  resetState: () => request<AppState>('/api/reset', { method: 'POST' }),
  getQuestions: (title: string) =>
    request<AdaptiveQuestionsResponse>(
      `/api/planner/questions?title=${encodeURIComponent(title)}`
    ),
  createProject: (payload: {
    title: string;
    biome: BiomeType;
    targetDays: number;
    answers: Record<string, string>;
  }) =>
    request<{ project: any; state: AppState }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteProject: (projectId: string) =>
    request<AppState>(`/api/projects/${projectId}`, { method: 'DELETE' }),
  completeStage: (projectId: string, stageId: string) =>
    request<AppState>(`/api/projects/${projectId}/stages/${stageId}/complete`, {
      method: 'POST',
    }),
  updateStage: (
    projectId: string,
    stageId: string,
    patch: { dueDate?: string; modules?: StepModule[]; isHardDeadline?: boolean }
  ) =>
    request<AppState>(`/api/projects/${projectId}/stages/${stageId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  breakdownStage: (projectId: string, stageId: string) =>
    request<AppState>(`/api/projects/${projectId}/stages/${stageId}/breakdown`, {
      method: 'POST',
    }),
  autoBalanceTimeline: () =>
    request<AppState>('/api/timeline/auto-balance', { method: 'POST' }),
  sendCheckInMessage: (payload: {
    text?: string;
    actionType?: string;
    payload?: Record<string, any>;
  }) =>
    request<AppState>('/api/checkin/message', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
