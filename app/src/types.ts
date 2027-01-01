export type BiomeType =
  | 'garden'
  | 'build'
  | 'sanctuary'
  | 'voyage'
  | 'observatory'
  | 'celebration';

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface QuoteEntry {
  id: string;
  vendor: string;
  price: string;
  phone: string;
  note: string;
  chosen: boolean;
}

export interface DimensionItem {
  id: string;
  room: string;
  spec: string;
  note: string;
}

export interface LinkItem {
  id: string;
  label: string;
  url: string;
}

export type StepModule =
  | { id: string; type: 'checklist'; title: string; items: ChecklistItem[] }
  | { id: string; type: 'quotes'; title: string; entries: QuoteEntry[] }
  | { id: string; type: 'dimensions'; title: string; items: DimensionItem[] }
  | {
      id: string;
      type: 'habit';
      title: string;
      targetPerWeek: number;
      completedThisWeek: number;
      unit: string;
    }
  | { id: string; type: 'notes'; title: string; text: string }
  | { id: string; type: 'links'; title: string; links: LinkItem[] };

export interface ProjectStage {
  id: string;
  order: number;
  title: string;
  summary: string;
  dueDate: string;
  isHardDeadline: boolean;
  status: 'done' | 'active' | 'upcoming';
  estimatedMins: number;
  calendarSlot?: string;
  modules: StepModule[];
}

export interface LifeProject {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  biome: BiomeType;
  accentColor: string;
  targetDate: string;
  isPersonalGrowth: boolean;
  createdAt: string;
  stages: ProjectStage[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  source: 'google' | 'pebble';
  projectId?: string;
}

export interface QuickAction {
  label: string;
  actionType: string;
  payload?: Record<string, any>;
}

export interface MomoMessage {
  id: string;
  sender: 'momo' | 'user';
  timestamp: string;
  text: string;
  quickActions?: QuickAction[];
}

export interface AppState {
  stars: number;
  settings: {
    userName: string;
    dailyDigestTime: string;
    quietHoursStart: string;
    tone: string;
    googleCalendarConnected: boolean;
    googleCalendarEmail: string;
  };
  calendarEvents: CalendarEvent[];
  projects: LifeProject[];
  messages: MomoMessage[];
}

export interface AdaptiveQuestion {
  id: string;
  prompt: string;
  options: string[];
}

export interface AdaptiveQuestionsResponse {
  suggestedBiome: BiomeType;
  category: string;
  isPersonalGrowth: boolean;
  calendarNote: string;
  questions: AdaptiveQuestion[];
}

export interface ProjectedAnchor {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}
