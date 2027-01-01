import { BiomeType } from './types';

export const COLORS = {
  bgTop: '#EFF4F1',
  bgBottom: '#FAF6EE',
  surface: '#FFFFFF',
  surfaceWarm: '#FBF8F2',
  surfaceTint: '#F2EFE8',
  border: '#E6E0D4',
  ink: '#2A2D2A',
  inkMuted: '#69706A',
  inkSoft: '#929891',
  sage: '#5F8D72',
  sageLight: '#E7F1EA',
  sageDark: '#476E57',
  amber: '#DDA149',
  amberLight: '#FDF3DF',
  coral: '#D86C5C',
  coralLight: '#FCECE9',
  sky: '#5B92B8',
  skyLight: '#E8F2F9',
  sand: '#D8C7AE',
  sandLight: '#F4EDE1',
  plum: '#C4819B',
  plumLight: '#F8ECF1',
};

export const BIOME_META: Record<
  BiomeType,
  { label: string; shortDesc: string; color: string; pillBg: string; emoji: string }
> = {
  garden: {
    label: 'School & Family',
    shortDesc: 'Education, P1, parenting',
    color: '#6E9A7D',
    pillBg: '#E6F1EA',
    emoji: '🏫',
  },
  build: {
    label: 'Home & Build',
    shortDesc: 'Moving, furniture, house',
    color: '#C98A6B',
    pillBg: '#F9ECE5',
    emoji: '🏡',
  },
  sanctuary: {
    label: 'Personal Growth',
    shortDesc: 'Fitness, habits, mindfulness',
    color: '#D4A553',
    pillBg: '#FBF2DE',
    emoji: '🌿',
  },
  voyage: {
    label: 'Travel & Voyage',
    shortDesc: 'Trips, visas, career',
    color: '#C4819B',
    pillBg: '#F8EBF0',
    emoji: '🚆',
  },
  observatory: {
    label: 'Study & Goals',
    shortDesc: 'Finance, exams, creative',
    color: '#5B87A8',
    pillBg: '#E8F1F8',
    emoji: '🔭',
  },
  celebration: {
    label: 'Celebration',
    shortDesc: 'Weddings, parties, milestones',
    color: '#D67F8B',
    pillBg: '#FBECF0',
    emoji: '🎉',
  },
};

export function formatShortDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function daysUntil(iso: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${iso}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function getProjectProgress(stages: { status: string }[]): {
  done: number;
  total: number;
  ratio: number;
  percent: number;
} {
  const total = Math.max(1, stages.length);
  const done = stages.filter((s) => s.status === 'done').length;
  const ratio = done / total;
  return { done, total, ratio, percent: Math.round(ratio * 100) };
}
