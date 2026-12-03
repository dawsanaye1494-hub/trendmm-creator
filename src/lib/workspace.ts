import { useSyncExternalStore } from 'react';

export type ContentLanguage = 'my' | 'en' | 'both';
export type ContentStatus = 'saved' | 'drafted' | 'archived';
export type DraftStatus = 'draft' | 'ready' | 'published' | 'archived';
export type CalendarStatus = 'planned' | 'draft' | 'published' | 'cancelled';

export type TrackedTopic = {
  id: string;
  keyword: string;
  category: string;
  language: ContentLanguage;
  createdAt: string;
};

export type ContentIdea = {
  id: string;
  title: string;
  topic: string;
  description: string;
  platform: string;
  language: ContentLanguage;
  format: string;
  hook: string;
  hashtags: string[];
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
};

export type ContentDraft = {
  id: string;
  title: string;
  topic: string;
  platform: string;
  language: ContentLanguage;
  duration: string;
  body: string;
  status: DraftStatus;
  createdAt: string;
  updatedAt: string;
};

export type CalendarEntry = {
  id: string;
  title: string;
  platform: string;
  scheduledAt: string;
  status: CalendarStatus;
  notes: string;
  createdAt: string;
};

export type ResearchSourceKey = 'web' | 'youtube' | 'facebook' | 'tiktok';

export type ResearchResult = {
  title: string;
  url: string;
  content: string;
  score: number | null;
  publishedAt: string | null;
};

export type ResearchSourceReport = {
  source: ResearchSourceKey;
  label: string;
  answer: string | null;
  results: ResearchResult[];
  resultCount: number;
  creditsUsed?: number | null;
  error?: string;
};

export type SavedResearchReport = {
  id: string;
  query: string;
  region: 'MM' | 'GLOBAL';
  timeRange: 'day' | 'week' | 'month' | 'year' | 'any';
  researchedAt: string;
  totalResults: number;
  totalCredits?: number;
  searches: ResearchSourceReport[];
  coverageNote: string;
  sourceNote: string;
};

export type CreatorProfile = {
  displayName: string;
  niche: string;
  audience: string;
  language: ContentLanguage;
};

export type WorkspaceData = {
  version: 1;
  profile: CreatorProfile;
  topics: TrackedTopic[];
  ideas: ContentIdea[];
  drafts: ContentDraft[];
  calendar: CalendarEntry[];
  researchReports: SavedResearchReport[];
};

const STORAGE_KEY = 'trendmm-creator.workspace.v1';

const emptyWorkspace = (): WorkspaceData => ({
  version: 1,
  profile: {
    displayName: 'Creator',
    niche: '',
    audience: '',
    language: 'my',
  },
  topics: [],
  ideas: [],
  drafts: [],
  calendar: [],
  researchReports: [],
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readWorkspace(): WorkspaceData {
  if (typeof window === 'undefined') return emptyWorkspace();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyWorkspace();
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value)) return emptyWorkspace();

    return {
      version: 1,
      profile: {
        ...emptyWorkspace().profile,
        ...(isRecord(value.profile) ? value.profile : {}),
      } as CreatorProfile,
      topics: Array.isArray(value.topics) ? value.topics as TrackedTopic[] : [],
      ideas: Array.isArray(value.ideas) ? value.ideas as ContentIdea[] : [],
      drafts: Array.isArray(value.drafts) ? value.drafts as ContentDraft[] : [],
      calendar: Array.isArray(value.calendar) ? value.calendar as CalendarEntry[] : [],
      researchReports: Array.isArray(value.researchReports) ? value.researchReports as SavedResearchReport[] : [],
    };
  } catch {
    return emptyWorkspace();
  }
}

let snapshot = readWorkspace();
const serverSnapshot = emptyWorkspace();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      snapshot = readWorkspace();
      notify();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function getSnapshot() {
  return snapshot;
}

export function useWorkspace() {
  return useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot);
}

export function updateWorkspace(updater: (current: WorkspaceData) => WorkspaceData) {
  snapshot = updater(snapshot);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch (error) {
    console.error('Could not persist the creator workspace in this browser.', error);
  }
  notify();
}

export function createId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function importWorkspaceJson(raw: string): boolean {
  const parsed: unknown = JSON.parse(raw);
  if (!isRecord(parsed)) return false;
  if (!Array.isArray(parsed.topics) || !Array.isArray(parsed.ideas) ||
      !Array.isArray(parsed.drafts) || !Array.isArray(parsed.calendar)) return false;

  const profile = isRecord(parsed.profile) ? parsed.profile : {};
  snapshot = {
    version: 1,
    profile: {
      displayName: typeof profile.displayName === 'string' ? profile.displayName : 'Creator',
      niche: typeof profile.niche === 'string' ? profile.niche : '',
      audience: typeof profile.audience === 'string' ? profile.audience : '',
      language: profile.language === 'en' || profile.language === 'both' ? profile.language : 'my',
    },
    topics: parsed.topics as TrackedTopic[],
    ideas: parsed.ideas as ContentIdea[],
    drafts: parsed.drafts as ContentDraft[],
    calendar: parsed.calendar as CalendarEntry[],
    researchReports: Array.isArray(parsed.researchReports) ? parsed.researchReports as SavedResearchReport[] : [],
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  notify();
  return true;
}

export function clearWorkspace() {
  snapshot = emptyWorkspace();
  window.localStorage.removeItem(STORAGE_KEY);
  notify();
}
