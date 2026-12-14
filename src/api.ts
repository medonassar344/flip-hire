import axios from 'axios';
import {
  Candidate,
  Skill,
  Assessment,
  Interview,
  SearchFilters,
  ProfileAnalyticsData,
  InterviewSlot,
  ParsedQueryCriteria,
} from './types';
import { demoEngine } from './services/demoEngine';

declare global {
  interface Window {
    desktopAPI?: {
      isElectron: boolean;
      getPlatform: () => string;
      getServerPort: () => Promise<number>;
      getApiBaseUrl: () => Promise<string>;
      sendNotification: (payload: { title: string; body: string; icon?: string }) => Promise<boolean>;
      minimize: () => void;
      maximize: () => void;
      close: () => void;
      openExternal: (url: string) => Promise<void>;
    };
  }
}

export type EngineMode = 'backend' | 'demo';

let resolvedMode: EngineMode | null = null;
let cachedBaseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

async function detectBackendMode(): Promise<EngineMode> {
  if (resolvedMode) return resolvedMode;

  // 1. Inside Electron Desktop wrapper -> always connect to local embedded PHP server
  if (window.desktopAPI?.isElectron) {
    try {
      const url = await window.desktopAPI.getApiBaseUrl();
      if (url) cachedBaseUrl = url;
      resolvedMode = 'backend';
      return 'backend';
    } catch {
      resolvedMode = 'demo';
      return 'demo';
    }
  }

  // 2. If explicitly hosted on a remote HTTPS/public domain without VITE_API_URL, immediately use Demo Engine (no slow failed localhost fetches!)
  const isLocalHost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.protocol === 'file:';

  if (!isLocalHost && !import.meta.env.VITE_API_URL) {
    resolvedMode = 'demo';
    return 'demo';
  }

  // 3. On localhost or custom VITE_API_URL, probe /health quickly (450ms timeout)
  try {
    await axios.get(`${cachedBaseUrl}/health`, { timeout: 450 });
    resolvedMode = 'backend';
    return 'backend';
  } catch {
    resolvedMode = 'demo';
    return 'demo';
  }
}

const apiClient = axios.create({
  baseURL: cachedBaseUrl,
  timeout: 4000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

async function withFallback<T>(backendCall: () => Promise<T>, demoCall: () => T): Promise<T> {
  const mode = await detectBackendMode();
  if (mode === 'demo') {
    return demoCall();
  }
  try {
    apiClient.defaults.baseURL = cachedBaseUrl;
    return await backendCall();
  } catch {
    resolvedMode = 'demo';
    return demoCall();
  }
}

export const api = {
  getEngineMode: async (): Promise<EngineMode> => detectBackendMode(),

  searchCandidates: async (
    filters: SearchFilters
  ): Promise<{ count: number; parsed_criteria: ParsedQueryCriteria; data: Candidate[] }> => {
    return withFallback(
      async () => {
        const params = new URLSearchParams();
        if (filters.q) params.append('q', filters.q);
        if (filters.skills?.length) params.append('skills', filters.skills.join(','));
        if (filters.min_experience !== undefined && filters.min_experience > 0) {
          params.append('min_experience', filters.min_experience.toString());
        }
        if (filters.max_experience !== undefined) {
          params.append('max_experience', filters.max_experience.toString());
        }
        if (filters.location) params.append('location', filters.location);
        if (filters.work_mode && filters.work_mode !== 'all') {
          params.append('work_mode', filters.work_mode);
        }
        if (filters.min_salary !== undefined) params.append('min_salary', filters.min_salary.toString());
        if (filters.max_salary !== undefined && filters.max_salary < 10000) {
          params.append('max_salary', filters.max_salary.toString());
        }
        if (filters.last_active && filters.last_active !== 'any') {
          params.append('last_active', filters.last_active);
        }
        if (filters.sort_by) params.append('sort_by', filters.sort_by);
        if (filters.immediate_only) params.append('immediate_only', '1');
        if (filters.blind_mode) params.append('blind_mode', '1');

        const res = await apiClient.get('/candidates/search', { params });
        return res.data;
      },
      () => demoEngine.searchCandidates(filters)
    );
  },

  listCandidatesForSwitcher: async (): Promise<Candidate[]> => {
    return withFallback(
      async () => {
        const res = await apiClient.get('/candidates/search');
        return res.data.data;
      },
      () => demoEngine.listAllCandidatesSummary()
    );
  },

  getCandidate: async (id: number, incrementView = false): Promise<Candidate> => {
    return withFallback(
      async () => {
        const res = await apiClient.get(`/candidates/${id}`, {
          params: incrementView ? { inspect: '1' } : {},
        });
        return res.data.data;
      },
      () => demoEngine.getCandidate(id, incrementView)
    );
  },

  createCandidate: async (payload: any): Promise<Candidate> => {
    return withFallback(
      async () => {
        const res = await apiClient.post('/candidates', payload);
        return res.data.data;
      },
      () => demoEngine.createCandidate(payload)
    );
  },

  toggleAvailability: async (id: number): Promise<{ is_available_immediately: boolean; message: string }> => {
    return withFallback(
      async () => {
        const res = await apiClient.patch(`/candidates/${id}/availability`);
        return res.data;
      },
      () => demoEngine.toggleAvailability(id)
    );
  },

  toggleTopTalent: async (id: number): Promise<{ is_top_talent: boolean; message: string }> => {
    return withFallback(
      async () => {
        const res = await apiClient.patch(`/candidates/${id}/top-talent`);
        return res.data;
      },
      () => demoEngine.toggleTopTalent(id)
    );
  },

  getTopTalent: async (): Promise<Candidate[]> => {
    return withFallback(
      async () => {
        const res = await apiClient.get('/candidates/top-talent');
        return res.data.data;
      },
      () => demoEngine.getTopTalent()
    );
  },

  getAnalytics: async (id: number): Promise<ProfileAnalyticsData> => {
    return withFallback(
      async () => {
        const res = await apiClient.get(`/candidates/${id}/analytics`);
        return res.data.data;
      },
      () => demoEngine.getAnalytics(id)
    );
  },

  getSkills: async (): Promise<Skill[]> => {
    return withFallback(
      async () => {
        const res = await apiClient.get('/skills');
        return res.data.data;
      },
      () => demoEngine.getSkills()
    );
  },

  getAssessments: async (): Promise<Assessment[]> => {
    return withFallback(
      async () => {
        const res = await apiClient.get('/assessments');
        return res.data.data;
      },
      () => demoEngine.getAssessments()
    );
  },

  getAssessmentDetails: async (id: number): Promise<Assessment> => {
    return withFallback(
      async () => {
        const res = await apiClient.get(`/assessments/${id}`);
        return res.data.data;
      },
      () => demoEngine.getAssessmentDetails(id)
    );
  },

  submitAssessment: async (
    assessmentId: number,
    candidateId: number,
    answers: Record<number, number>
  ): Promise<any> => {
    return withFallback(
      async () => {
        const res = await apiClient.post(`/assessments/${assessmentId}/submit`, {
          candidate_id: candidateId,
          answers,
        });
        return res.data;
      },
      () => demoEngine.submitAssessment(assessmentId, candidateId, answers)
    );
  },

  getInterviews: async (candidateId?: number): Promise<Interview[]> => {
    return withFallback(
      async () => {
        const params = candidateId ? { candidate_id: candidateId } : {};
        const res = await apiClient.get('/interviews', { params });
        return res.data.data;
      },
      () => demoEngine.getInterviews(candidateId)
    );
  },

  createInterviewInvite: async (payload: {
    candidate_id: number;
    employer_name: string;
    employer_email: string;
    job_title: string;
    interview_mode: 'online' | 'office';
    location_or_link: string;
    notes?: string;
    proposed_slots: InterviewSlot[];
  }): Promise<Interview> => {
    return withFallback(
      async () => {
        const res = await apiClient.post('/interviews', payload);
        return res.data.data;
      },
      () => demoEngine.createInterviewInvite(payload)
    );
  },

  respondToInterview: async (
    interviewId: number,
    action: 'accept' | 'decline',
    selected_slot?: InterviewSlot,
    decline_reason?: string
  ): Promise<any> => {
    return withFallback(
      async () => {
        const res = await apiClient.patch(`/interviews/${interviewId}/respond`, {
          action,
          selected_slot,
          decline_reason,
        });
        return res.data;
      },
      () => demoEngine.respondToInterview(interviewId, action, selected_slot, decline_reason)
    );
  },

  getSlotPresets: async (): Promise<InterviewSlot[]> => {
    return withFallback(
      async () => {
        const res = await apiClient.get('/interviews/slots/presets');
        return res.data.data;
      },
      () => demoEngine.getSlotPresets()
    );
  },

  resetDemo: (): void => {
    demoEngine.resetDemoData();
  },
};
