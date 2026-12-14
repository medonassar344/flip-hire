export type WorkMode = 'remote' | 'hybrid' | 'onsite';
export type LastActiveFilter = 'any' | 'today' | 'week';

export interface Skill {
  id: number;
  name: string;
  category: string;
  candidates_count?: number;
}

export interface CandidateSkillPivot {
  candidate_id: number;
  skill_id: number;
  is_verified: boolean;
  assessment_score: number | null;
  years_experience: number;
}

export interface CandidateSkillItem extends Skill {
  pivot?: CandidateSkillPivot;
}

export interface PastProject {
  id?: number;
  title: string;
  description: string;
  tech_stack: string[];
  live_url?: string;
  github_url?: string;
}

export interface Candidate {
  id: number;
  candidate_code: string;
  name: string;
  email: string;
  phone?: string;
  title: string;
  bio?: string;
  years_of_experience: number;
  location: string;
  work_mode: WorkMode;
  expected_salary: number;
  currency: string;
  notice_period: string;
  is_available_immediately: boolean;
  avatar_url?: string | null;
  gender?: string | null;
  age?: number | null;
  video_intro_url?: string | null;
  is_top_talent: boolean;
  profile_views_count: number;
  last_active_at?: string;
  match_percentage?: number | null;
  match_highlights?: string[];
  skills?: CandidateSkillItem[];
  past_projects?: PastProject[];
  candidate_skills?: {
    id: number;
    is_verified: boolean;
    assessment_score: number | null;
    years_experience: number;
    skill: Skill;
  }[];
}

export interface AssessmentQuestion {
  id: number;
  question: string;
  options: string[];
  selected_index?: number;
  correct_index?: number;
  explanation?: string;
  is_correct?: boolean;
}

export interface Assessment {
  id: number;
  title: string;
  skill_name: string;
  skill_id: number;
  duration_minutes: number;
  passing_score: number;
  total_questions?: number;
  questions?: AssessmentQuestion[];
}

export interface InterviewSlot {
  id: string;
  date: string;
  time: string;
  day_name?: string;
  label?: string;
}

export interface Interview {
  id: number;
  candidate_id: number;
  employer_name: string;
  employer_email: string;
  job_title: string;
  interview_mode: 'online' | 'office';
  location_or_link: string;
  notes?: string;
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  proposed_slots: InterviewSlot[];
  selected_slot?: InterviewSlot | null;
  decline_reason?: string | null;
  created_at: string;
  candidate?: Candidate;
}

export interface SearchFilters {
  q: string;
  skills: string[];
  min_experience?: number;
  max_experience?: number;
  location?: string;
  work_mode: string;
  min_salary?: number;
  max_salary?: number;
  last_active?: LastActiveFilter;
  sort_by: 'match' | 'last_active' | 'salary_asc' | 'salary_desc' | 'experience';
  immediate_only: boolean;
  blind_mode: boolean;
}

export interface ParsedQueryCriteria {
  raw_query: string;
  skills: string[];
  min_experience: number | null;
  location: string | null;
  work_mode: string | null;
  immediate_availability: boolean;
}

export interface ProfileAnalyticsData {
  total_views: number;
  is_available_immediately: boolean;
  verified_skills_count: number;
  recent_search_keywords: { search_query: string; count: number }[];
  actionable_optimization_tips: string[];
}

export interface InjazSettings {
  companyName: string;
  recruiterName: string;
  recruiterEmail: string;
  defaultMeetingLink: string;
  officeAddress: string;
  defaultDuration: number;
  minMatchThreshold: number;
  skillsWeight: number;
  expWeight: number;
  availWeight: number;
  enforceBlindDefault: boolean;
  enableDesktopNotifications: boolean;
  slots: { id: string; label: string; time: string }[];
}
