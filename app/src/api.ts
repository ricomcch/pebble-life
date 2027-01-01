import { Platform } from 'react-native';
import { AdaptiveQuestionsResponse, AppState, BiomeType, StepModule } from './types';
import { Lang } from './i18n';

function resolveApiBase(): string {
  if (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const { hostname, port, origin } = window.location;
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
  getQuestions: (title: string, lang: Lang = 'en') =>
    request<AdaptiveQuestionsResponse>(
      `/api/planner/questions?title=${encodeURIComponent(title)}&lang=${encodeURIComponent(lang)}`
    ),
  createProject: (payload: {
    title: string;
    biome: BiomeType;
    targetDays: number;
    answers: Record<string, string>;
    lang?: Lang;
  }) =>
    request<{ project: any; state: AppState }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteProject: (projectId: string) =>
    request<AppState>(`/api/projects/${projectId}`, { method: 'DELETE' }),
  completeStage: (projectId: string, stageId: string, lang: Lang = 'en') =>
    request<AppState>(`/api/projects/${projectId}/stages/${stageId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ lang }),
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
  breakdownStage: (projectId: string, stageId: string, lang: Lang = 'en') =>
    request<AppState>(`/api/projects/${projectId}/stages/${stageId}/breakdown`, {
      method: 'POST',
      body: JSON.stringify({ lang }),
    }),
  autoBalanceTimeline: (lang: Lang = 'en') =>
    request<AppState>('/api/timeline/auto-balance', {
      method: 'POST',
      body: JSON.stringify({ lang }),
    }),
  sendCheckInMessage: (payload: {
    text?: string;
    actionType?: string;
    payload?: Record<string, any>;
    lang?: Lang;
  }) =>
    request<AppState>('/api/checkin/message', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
