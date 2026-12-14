import {
  Assessment,
  Candidate,
  InjazSettings,
  Interview,
  InterviewSlot,
  ParsedQueryCriteria,
  ProfileAnalyticsData,
  SearchFilters,
  Skill,
} from '../types';
import {
  createInitialAnalytics,
  createInitialCandidates,
  createInitialInterviews,
  DEFAULT_SETTINGS,
  INITIAL_ASSESSMENTS,
  INITIAL_SKILLS,
} from '../data/seedData';

const STORAGE_KEY = 'injaz_demo_state_v2';
const SETTINGS_KEY = 'injaz_settings';

interface DemoDatabaseState {
  candidates: Candidate[];
  skills: Skill[];
  assessments: Assessment[];
  interviews: Interview[];
  analytics: Record<number, { search_query: string; count: number }[]>;
}

const SKILL_SYNONYMS: Record<string, string> = {
  'فلاتر': 'Flutter',
  'flutter': 'Flutter',
  'رياكت نيتف': 'React Native',
  'react native': 'React Native',
  'رياكت': 'React',
  'react': 'React',
  'لارافيل': 'Laravel',
  'laravel': 'Laravel',
  'بي اتش بي': 'PHP',
  'php': 'PHP',
  'نود': 'Node.js',
  'node.js': 'Node.js',
  'node': 'Node.js',
  'تايب سكريبت': 'TypeScript',
  'typescript': 'TypeScript',
  'جافاسكريبت': 'JavaScript',
  'javascript': 'JavaScript',
  'بايثون': 'Python',
  'python': 'Python',
  'دوكر': 'Docker',
  'docker': 'Docker',
  'كوبرنيتس': 'Kubernetes',
  'kubernetes': 'Kubernetes',
  'فيو': 'Vue.js',
  'vue.js': 'Vue.js',
  'vue': 'Vue.js',
  'سويفت': 'Swift',
  'swift': 'Swift',
  'كوتلن': 'Kotlin',
  'kotlin': 'Kotlin',
  'بوستجرس': 'PostgreSQL',
  'postgresql': 'PostgreSQL',
  'postgres': 'PostgreSQL',
  'غراف كيو إل': 'GraphQL',
  'graphql': 'GraphQL',
  'تيلويند': 'Tailwind CSS',
  'tailwind': 'Tailwind CSS',
  'aws': 'AWS',
  'دارت': 'Dart',
  'dart': 'Dart',
  'ذكاء اصطناعي': 'Python',
  'ai': 'Python',
};

const LOCATION_SYNONYMS: Record<string, string> = {
  'القاهرة': 'Cairo',
  'القاهره': 'Cairo',
  'cairo': 'Cairo',
  'الرياض': 'Riyadh',
  'riyadh': 'Riyadh',
  'دبي': 'Dubai',
  'dubai': 'Dubai',
  'الإسكندرية': 'Alexandria',
  'الاسكندرية': 'Alexandria',
  'اسكندرية': 'Alexandria',
  'alexandria': 'Alexandria',
  'عمان': 'Amman',
  'amman': 'Amman',
  'جدة': 'Jeddah',
  'jeddah': 'Jeddah',
  'الجيزة': 'Giza',
  'giza': 'Giza',
  'لندن': 'London',
  'london': 'London',
};

function loadState(): DemoDatabaseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDatabaseState;
      if (Array.isArray(parsed.candidates) && parsed.candidates.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Corrupted localStorage - reset gracefully
  }

  const initial: DemoDatabaseState = {
    candidates: createInitialCandidates(),
    skills: INITIAL_SKILLS,
    assessments: INITIAL_ASSESSMENTS,
    interviews: createInitialInterviews(),
    analytics: createInitialAnalytics(),
  };
  saveState(initial);
  return initial;
}

function saveState(state: DemoDatabaseState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function getSettings(): InjazSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // Fallback
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: InjazSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function parseNaturalQuery(query: string, availableSkills: Skill[]): ParsedQueryCriteria {
  const normalized = query.trim().toLowerCase();
  const parsed: ParsedQueryCriteria = {
    raw_query: query,
    skills: [],
    min_experience: null,
    location: null,
    work_mode: null,
    immediate_availability: false,
  };

  if (!normalized) return parsed;

  // 1. Detect skills via bilingual dictionary
  for (const [synonym, canonical] of Object.entries(SKILL_SYNONYMS)) {
    if (normalized.includes(synonym) && !parsed.skills.includes(canonical)) {
      parsed.skills.push(canonical);
    }
  }

  // Also check any custom DB skills
  for (const skill of availableSkills) {
    if (normalized.includes(skill.name.toLowerCase()) && !parsed.skills.includes(skill.name)) {
      parsed.skills.push(skill.name);
    }
  }

  // Deduplicate "React" if only "React Native" was intended? Actually keep both if explicitly present,
  // but if query contains "react native" and not standalone "react", avoid false-positive "React".
  if (parsed.skills.includes('React Native') && !/\breact\b(?!\s+native)/i.test(normalized) && !/رياكت(?!\s+نيتف)/.test(normalized)) {
    parsed.skills = parsed.skills.filter((s) => s !== 'React');
  }

  // 2. Detect Years of Experience: "خبرة 3 سنوات", "3 سنوات", "2+ years", "3 yrs"
  const expRegex = /(?:خبرة\s*(\d+)|(\d+)\s*\+?\s*(?:سنوات|سنة|عام|أعوام|years|year|yrs|yr))/i;
  const expMatch = normalized.match(expRegex);
  if (expMatch) {
    const val = parseInt(expMatch[1] || expMatch[2], 10);
    if (!Number.isNaN(val)) {
      parsed.min_experience = val;
    }
  }

  // 3. Detect Location
  for (const [synonym, canonical] of Object.entries(LOCATION_SYNONYMS)) {
    if (normalized.includes(synonym)) {
      parsed.location = canonical;
      break;
    }
  }

  // 4. Detect Work Mode
  if (/(remote|عن بعد|عن بُعد|ريموت|اونلاين)/i.test(normalized)) {
    parsed.work_mode = 'remote';
  } else if (/(hybrid|هجين|مختلط)/i.test(normalized)) {
    parsed.work_mode = 'hybrid';
  } else if (/(onsite|on-site|حضوري|في مقر العمل|مكتبي)/i.test(normalized)) {
    parsed.work_mode = 'onsite';
  }

  // 5. Detect Immediate Availability
  if (/(immediate|urgently|urgent|متاح فوراً|متاح فورا|فوري|فوراً|فورا|جاهز للعمل|حالياً)/i.test(normalized)) {
    parsed.immediate_availability = true;
  }

  return parsed;
}

export const demoEngine = {
  resetDemoData: (): void => {
    const fresh: DemoDatabaseState = {
      candidates: createInitialCandidates(),
      skills: INITIAL_SKILLS,
      assessments: INITIAL_ASSESSMENTS,
      interviews: createInitialInterviews(),
      analytics: createInitialAnalytics(),
    };
    saveState(fresh);
  },

  searchCandidates: (filters: SearchFilters): {
    count: number;
    parsed_criteria: ParsedQueryCriteria;
    data: Candidate[];
  } => {
    const state = loadState();
    const settings = getSettings();
    const rawQuery = (filters.q || '').trim();
    const parsed = parseNaturalQuery(rawQuery, state.skills);

    const targetSkills = Array.from(new Set([...(parsed.skills || []), ...(filters.skills || [])]));
    const minExp = filters.min_experience !== undefined && filters.min_experience > 0
      ? filters.min_experience
      : parsed.min_experience;
    const locationFilter = (filters.location || parsed.location || '').trim();
    const workModeFilter = filters.work_mode && filters.work_mode !== 'all'
      ? filters.work_mode
      : parsed.work_mode;
    const immediateOnly = Boolean(filters.immediate_only || parsed.immediate_availability);
    const maxSalary = filters.max_salary;
    const lastActive = filters.last_active || 'any';

    // Determine whether search/filter criteria are active (match score only shows when true)
    const hasQuery =
      Boolean(rawQuery) ||
      targetSkills.length > 0 ||
      (minExp !== null && minExp !== undefined && minExp > 0) ||
      Boolean(locationFilter) ||
      Boolean(workModeFilter && workModeFilter !== 'all') ||
      immediateOnly ||
      Boolean(maxSalary && maxSalary < 10000) ||
      lastActive !== 'any';

    // Apply hard filters first (mirroring SQL query in CandidateController)
    const now = Date.now();
    const filtered = state.candidates.filter((c) => {
      const cSkillNames = (c.skills || []).map((s) => s.name.toLowerCase());

      if (targetSkills.length > 0) {
        const matchesAnySkill = targetSkills.some((ts) => cSkillNames.includes(ts.toLowerCase()));
        // Also check bio / title text fallback for free-text searches like "DevOps" or "Architect"
        const haystack = `${c.title} ${c.bio || ''}`.toLowerCase();
        const matchesText = targetSkills.some((ts) => haystack.includes(ts.toLowerCase()));
        if (!matchesAnySkill && !matchesText) return false;
      }

      if (minExp !== null && minExp !== undefined && c.years_of_experience < minExp) {
        return false;
      }

      if (locationFilter) {
        if (!c.location.toLowerCase().includes(locationFilter.toLowerCase())) {
          return false;
        }
      }

      if (workModeFilter && workModeFilter !== 'all') {
        if (c.work_mode !== workModeFilter) {
          return false;
        }
      }

      if (maxSalary !== undefined && c.expected_salary > maxSalary) {
        return false;
      }

      if (immediateOnly && !c.is_available_immediately) {
        return false;
      }

      if (lastActive === 'today' && c.last_active_at) {
        const diffHours = (now - new Date(c.last_active_at).getTime()) / 3_600_000;
        if (diffHours > 24) return false;
      } else if (lastActive === 'week' && c.last_active_at) {
        const diffDays = (now - new Date(c.last_active_at).getTime()) / 86_400_000;
        if (diffDays > 7) return false;
      }

      // Free text fallback if user typed words not matched by synonyms
      if (rawQuery && targetSkills.length === 0 && !minExp && !locationFilter && !workModeFilter && !immediateOnly) {
        const qLower = rawQuery.toLowerCase();
        const searchable = `${c.name} ${c.title} ${c.bio || ''} ${c.location} ${cSkillNames.join(' ')}`.toLowerCase();
        const tokens = qLower.split(/\s+/).filter((t) => t.length > 1);
        if (tokens.length > 0 && !tokens.some((tok) => searchable.includes(tok))) {
          return false;
        }
      }

      return true;
    });

    // Compute match score if search/filter active
    let results: Candidate[] = filtered.map((c) => {
      const copy: Candidate = JSON.parse(JSON.stringify(c));

      if (!hasQuery) {
        copy.match_percentage = null;
        copy.match_highlights = [];
        return copy;
      }

      let score = 52;
      const highlights: string[] = [];
      const skillWeightRatio = Math.max(0.5, (settings.skillsWeight || 45) / 45);
      const cSkillNames = (copy.skills || []).map((s) => s.name.toLowerCase());

      if (targetSkills.length > 0) {
        const matched = targetSkills.filter((ts) => cSkillNames.includes(ts.toLowerCase()));
        if (matched.length > 0) {
          score += Math.round((matched.length / targetSkills.length) * 32 * skillWeightRatio);
          const hasVerified = (copy.candidate_skills || []).some(
            (cs) => cs.is_verified && targetSkills.some((ts) => ts.toLowerCase() === cs.skill.name.toLowerCase())
          );
          if (hasVerified) {
            score += 10;
            highlights.push('Verified Skill Match');
          }
        }
      } else if (rawQuery) {
        // Free-text relevance boost
        score += 24;
      }

      if (minExp !== null && minExp !== undefined) {
        score += copy.years_of_experience >= minExp ? 12 : -12;
      }

      if (locationFilter && copy.location.toLowerCase().includes(locationFilter.toLowerCase())) {
        score += 12;
      }

      if (workModeFilter && workModeFilter !== 'all' && copy.work_mode === workModeFilter) {
        score += 10;
      }

      if (immediateOnly && copy.is_available_immediately) {
        score += 14;
      } else if (copy.is_available_immediately) {
        score += 5;
      }

      if (copy.is_top_talent) {
        score += 4;
      }

      const finalScore = Math.max(35, Math.min(99, score));
      copy.match_percentage = finalScore;
      copy.match_highlights = highlights;

      // Record query analytics dynamically when search query is entered
      if (rawQuery && finalScore >= 65) {
        const existingList = state.analytics[copy.id] || [];
        const existingEntry = existingList.find((item) => item.search_query === rawQuery);
        if (!existingEntry) {
          state.analytics[copy.id] = [{ search_query: rawQuery, count: 1 }, ...existingList].slice(0, 8);
        }
      }

      return copy;
    });

    if (rawQuery) {
      saveState(state);
    }

    // Sorting
    const sortBy = filters.sort_by || 'match';
    results.sort((a, b) => {
      if (sortBy === 'last_active') {
        return new Date(b.last_active_at || 0).getTime() - new Date(a.last_active_at || 0).getTime();
      }
      if (sortBy === 'salary_asc') {
        return a.expected_salary - b.expected_salary;
      }
      if (sortBy === 'salary_desc') {
        return b.expected_salary - a.expected_salary;
      }
      if (sortBy === 'experience') {
        return b.years_of_experience - a.years_of_experience;
      }
      if (hasQuery) {
        return (b.match_percentage || 0) - (a.match_percentage || 0);
      }
      if (a.is_top_talent !== b.is_top_talent) {
        return Number(b.is_top_talent) - Number(a.is_top_talent);
      }
      return b.id - a.id;
    });

    // Blind Hiring redaction
    if (filters.blind_mode) {
      results = results.map((c) => ({
        ...c,
        name: `Candidate #${c.candidate_code}`,
        avatar_url: null,
        gender: 'Hidden',
        age: null,
        email: 'anonymous@blind-screening.injaz',
        phone: undefined,
      }));
    }

    return {
      count: results.length,
      parsed_criteria: parsed,
      data: results,
    };
  },

  listAllCandidatesSummary: (): Candidate[] => {
    const state = loadState();
    return state.candidates;
  },

  getCandidate: (id: number, incrementView = false): Candidate => {
    const state = loadState();
    const candidate = state.candidates.find((c) => c.id === id) || state.candidates[0];
    if (incrementView) {
      candidate.profile_views_count += 1;
      saveState(state);
    }
    return JSON.parse(JSON.stringify(candidate));
  },

  createCandidate: (payload: any): Candidate => {
    const state = loadState();
    const nextId = state.candidates.reduce((max, c) => Math.max(max, c.id), 0) + 1;

    let code = `CND-${Math.floor(100 + Math.random() * 899)}`;
    while (state.candidates.some((c) => c.candidate_code === code)) {
      code = `CND-${Math.floor(100 + Math.random() * 899)}`;
    }

    const inputSkills: { name: string; years?: number }[] = Array.isArray(payload.skills) ? payload.skills : [];
    const attachedSkills: Candidate['skills'] = [];
    const attachedCandidateSkills: Candidate['candidate_skills'] = [];

    inputSkills.forEach((sItem, idx) => {
      const name = typeof sItem === 'string' ? sItem : sItem.name;
      if (!name?.trim()) return;
      const cleanName = name.trim();
      let skill = state.skills.find((sk) => sk.name.toLowerCase() === cleanName.toLowerCase());
      if (!skill) {
        const maxSkillId = state.skills.reduce((max, s) => Math.max(max, s.id), 0) + 1;
        skill = { id: maxSkillId, name: cleanName, category: 'Custom', candidates_count: 1 };
        state.skills.push(skill);
      }

      const years = typeof sItem === 'object' ? (sItem.years || 2) : 2;
      attachedSkills.push({
        ...skill,
        pivot: {
          candidate_id: nextId,
          skill_id: skill.id,
          is_verified: false,
          assessment_score: null,
          years_experience: years,
        },
      });
      attachedCandidateSkills.push({
        id: nextId * 100 + idx,
        is_verified: false,
        assessment_score: null,
        years_experience: years,
        skill,
      });
    });

    const newCandidate: Candidate = {
      id: nextId,
      candidate_code: code,
      name: payload.name,
      email: payload.email,
      phone: payload.phone || '',
      title: payload.title,
      bio: payload.bio || '',
      years_of_experience: Number(payload.years_of_experience) || 1,
      location: payload.location || 'Cairo, Egypt',
      work_mode: payload.work_mode || 'remote',
      expected_salary: Number(payload.expected_salary) || 3000,
      currency: payload.currency || 'USD',
      notice_period: payload.notice_period || 'Immediate',
      is_available_immediately: Boolean(payload.is_available_immediately),
      avatar_url: payload.avatar_url || null,
      video_intro_url: payload.video_intro_url || null,
      is_top_talent: false,
      profile_views_count: 1,
      last_active_at: new Date().toISOString(),
      skills: attachedSkills,
      candidate_skills: attachedCandidateSkills,
      past_projects: Array.isArray(payload.past_projects) ? payload.past_projects : [],
    };

    state.candidates.unshift(newCandidate);
    state.analytics[nextId] = [
      { search_query: `${newCandidate.title} ${newCandidate.location.split(',')[0]}`, count: 1 },
    ];
    saveState(state);
    return JSON.parse(JSON.stringify(newCandidate));
  },

  toggleAvailability: (id: number): { is_available_immediately: boolean; message: string } => {
    const state = loadState();
    const candidate = state.candidates.find((c) => c.id === id);
    if (!candidate) throw new Error('Candidate not found');

    candidate.is_available_immediately = !candidate.is_available_immediately;
    candidate.last_active_at = new Date().toISOString();
    saveState(state);

    return {
      is_available_immediately: candidate.is_available_immediately,
      message: candidate.is_available_immediately
        ? 'تم تفعيل وضع الجاهزية الفورية — أولوية الظهور في نتائج البحث مفعلة الآن'
        : 'تم إيقاف وضع الجاهزية الفورية',
    };
  },

  toggleTopTalent: (id: number): { is_top_talent: boolean; message: string } => {
    const state = loadState();
    const candidate = state.candidates.find((c) => c.id === id);
    if (!candidate) throw new Error('Candidate not found');

    candidate.is_top_talent = !candidate.is_top_talent;
    saveState(state);

    return {
      is_top_talent: candidate.is_top_talent,
      message: candidate.is_top_talent
        ? 'تم إدراج ملفك في قائمة نخبة الأسبوع (Top Talent Showcase)'
        : 'تم إلغاء الظهور في قائمة نخبة الأسبوع',
    };
  },

  getTopTalent: (): Candidate[] => {
    const state = loadState();
    return state.candidates
      .filter((c) => c.is_top_talent || (c.candidate_skills || []).some((cs) => cs.is_verified))
      .sort((a, b) => Number(b.is_top_talent) - Number(a.is_top_talent) || b.profile_views_count - a.profile_views_count)
      .slice(0, 8);
  },

  getAnalytics: (id: number): ProfileAnalyticsData => {
    const state = loadState();
    const candidate = state.candidates.find((c) => c.id === id) || state.candidates[0];
    const verifiedCount = (candidate.candidate_skills || []).filter((cs) => cs.is_verified).length;
    const keywords = state.analytics[candidate.id] || [];

    return {
      total_views: candidate.profile_views_count,
      is_available_immediately: candidate.is_available_immediately,
      verified_skills_count: verifiedCount,
      recent_search_keywords: keywords,
      actionable_optimization_tips: [
        'اجتياز اختبار مهارة (10 دقائق) بنتيجة ≥ 80% يمنحك شارة التوثيق ويرفع ظهورك بنسبة +15%.',
        'تفعيل مفتاح «متاح للمقابلات الفورية» يضعك في صدارة ترشيحات مسؤولي التوظيف.',
        'إضافة فيديو تعريفي (30 ثانية) وروابط مشاريع حية يضاعف فرص دعوات المقابلة المباشرة.',
      ],
    };
  },

  getSkills: (): Skill[] => {
    const state = loadState();
    return state.skills;
  },

  getAssessments: (): Assessment[] => {
    const state = loadState();
    return state.assessments.map(({ questions, ...rest }) => ({
      ...rest,
      total_questions: questions?.length || 0,
    }));
  },

  getAssessmentDetails: (id: number): Assessment => {
    const state = loadState();
    const found = state.assessments.find((a) => a.id === id);
    if (!found) throw new Error('Assessment not found');

    return {
      ...found,
      questions: (found.questions || []).map((q) => ({
        id: q.id,
        question: q.question,
        options: q.options,
      })),
    };
  },

  submitAssessment: (assessmentId: number, candidateId: number, answers: Record<number, number>) => {
    const state = loadState();
    const assessment = state.assessments.find((a) => a.id === assessmentId);
    const candidate = state.candidates.find((c) => c.id === candidateId);
    if (!assessment || !candidate) throw new Error('Invalid assessment or candidate');

    const questions = assessment.questions || [];
    let correctCount = 0;

    const feedback = questions.map((q) => {
      const selected = answers[q.id];
      const isCorrect = selected !== undefined && Number(selected) === Number(q.correct_index);
      if (isCorrect) correctCount += 1;

      return {
        question_id: q.id,
        question: q.question,
        selected_index: selected,
        correct_index: q.correct_index,
        is_correct: isCorrect,
        explanation: q.explanation || '',
      };
    });

    const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    const passed = score >= assessment.passing_score;

    if (passed) {
      const existingSkillPivot = (candidate.skills || []).find(
        (s) => s.id === assessment.skill_id || s.name.toLowerCase() === assessment.skill_name.toLowerCase()
      );
      if (existingSkillPivot && existingSkillPivot.pivot) {
        existingSkillPivot.pivot.is_verified = true;
        existingSkillPivot.pivot.assessment_score = Math.max(existingSkillPivot.pivot.assessment_score || 0, score);
      } else {
        const skillDef = state.skills.find((s) => s.id === assessment.skill_id) || {
          id: assessment.skill_id,
          name: assessment.skill_name,
          category: 'Tech',
        };
        candidate.skills = candidate.skills || [];
        candidate.skills.push({
          ...skillDef,
          pivot: {
            candidate_id: candidate.id,
            skill_id: skillDef.id,
            is_verified: true,
            assessment_score: score,
            years_experience: 2,
          },
        });
      }

      const csItem = (candidate.candidate_skills || []).find(
        (cs) => cs.skill.id === assessment.skill_id || cs.skill.name.toLowerCase() === assessment.skill_name.toLowerCase()
      );
      if (csItem) {
        csItem.is_verified = true;
        csItem.assessment_score = Math.max(csItem.assessment_score || 0, score);
      } else {
        const skillDef = state.skills.find((s) => s.id === assessment.skill_id) || {
          id: assessment.skill_id,
          name: assessment.skill_name,
          category: 'Tech',
        };
        candidate.candidate_skills = candidate.candidate_skills || [];
        candidate.candidate_skills.push({
          id: Date.now(),
          is_verified: true,
          assessment_score: score,
          years_experience: 2,
          skill: skillDef,
        });
      }

      saveState(state);
    }

    return {
      success: true,
      score,
      passed,
      passing_score: assessment.passing_score,
      is_verified: passed,
      feedback,
    };
  },

  getInterviews: (candidateId?: number): Interview[] => {
    const state = loadState();
    let list = state.interviews;
    if (candidateId) {
      list = list.filter((i) => i.candidate_id === candidateId);
    }
    return [...list].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  createInterviewInvite: (payload: {
    candidate_id: number;
    employer_name: string;
    employer_email: string;
    job_title: string;
    interview_mode: 'online' | 'office';
    location_or_link: string;
    notes?: string;
    proposed_slots: InterviewSlot[];
  }): Interview => {
    const state = loadState();
    const nextId = state.interviews.reduce((max, i) => Math.max(max, i.id), 0) + 1;
    const candidate = state.candidates.find((c) => c.id === payload.candidate_id);

    const newInterview: Interview = {
      id: nextId,
      candidate_id: payload.candidate_id,
      employer_name: payload.employer_name,
      employer_email: payload.employer_email,
      job_title: payload.job_title,
      interview_mode: payload.interview_mode,
      location_or_link: payload.location_or_link,
      notes: payload.notes,
      status: 'pending',
      proposed_slots: payload.proposed_slots,
      selected_slot: null,
      created_at: new Date().toISOString(),
      candidate: candidate ? { ...candidate } : undefined,
    };

    state.interviews.unshift(newInterview);
    saveState(state);
    return newInterview;
  },

  respondToInterview: (
    interviewId: number,
    action: 'accept' | 'decline',
    selected_slot?: InterviewSlot,
    decline_reason?: string
  ) => {
    const state = loadState();
    const interview = state.interviews.find((i) => i.id === interviewId);
    if (!interview) throw new Error('Interview not found');

    if (action === 'accept') {
      interview.status = 'accepted';
      interview.selected_slot = selected_slot || interview.proposed_slots[0];
      interview.decline_reason = null;
    } else {
      interview.status = 'declined';
      interview.decline_reason = decline_reason || 'Candidate declined';
    }

    saveState(state);
    return {
      success: true,
      status: interview.status,
      message: action === 'accept'
        ? `تم تأكيد موعد المقابلة مع ${interview.employer_name}`
        : `تم الاعتذار عن المقابلة`,
      data: interview,
    };
  },

  getSlotPresets: (): InterviewSlot[] => {
    const settings = getSettings();
    const configuredSlots = settings.slots || [];
    const slots: InterviewSlot[] = [];

    for (let day = 1; day <= 3; day++) {
      const d = new Date(Date.now() + day * 86_400_000);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });

      configuredSlots.forEach((cfg, idx) => {
        slots.push({
          id: `${cfg.id}_d${day}_${idx}`,
          date: dateStr,
          day_name: dayName,
          time: cfg.time,
          label: `${dayName} ${dateStr} • ${cfg.time}`,
        });
      });
    }

    return slots;
  },
};
