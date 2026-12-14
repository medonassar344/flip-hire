import {
  Assessment,
  Candidate,
  InjazSettings,
  Interview,
  Skill,
} from '../types';

export const DEFAULT_SETTINGS: InjazSettings = {
  companyName: 'إنجاز للتقنية والحلول الرقمية | Injaz Tech',
  recruiterName: 'م. كريم طارق — مدير استقطاب الكفاءات',
  recruiterEmail: 'talent@injaz.tech',
  defaultMeetingLink: 'https://meet.google.com/injaz-direct-room',
  officeAddress: 'برج نايل سيتي، الدور 14، كورنيش النيل، القاهرة',
  defaultDuration: 45,
  minMatchThreshold: 70,
  skillsWeight: 45,
  expWeight: 25,
  availWeight: 30,
  enforceBlindDefault: false,
  enableDesktopNotifications: true,
  slots: [
    { id: 'slot_morning', label: 'الفترة الصباحية', time: '11:00 AM (GMT+2)' },
    { id: 'slot_afternoon', label: 'فترة الظهيرة', time: '02:30 PM (GMT+2)' },
    { id: 'slot_evening', label: 'الفترة المسائية', time: '05:00 PM (GMT+2)' },
  ],
};

export const INITIAL_SKILLS: Skill[] = [
  { id: 1, name: 'Flutter', category: 'Mobile', candidates_count: 2 },
  { id: 2, name: 'React Native', category: 'Mobile', candidates_count: 2 },
  { id: 3, name: 'Swift', category: 'Mobile', candidates_count: 0 },
  { id: 4, name: 'Kotlin', category: 'Mobile', candidates_count: 0 },
  { id: 5, name: 'Dart', category: 'Mobile', candidates_count: 2 },
  { id: 6, name: 'React', category: 'Frontend', candidates_count: 3 },
  { id: 7, name: 'TypeScript', category: 'Frontend', candidates_count: 4 },
  { id: 8, name: 'JavaScript', category: 'Frontend', candidates_count: 2 },
  { id: 9, name: 'Next.js', category: 'Frontend', candidates_count: 2 },
  { id: 10, name: 'Tailwind CSS', category: 'Frontend', candidates_count: 2 },
  { id: 11, name: 'Vue.js', category: 'Frontend', candidates_count: 0 },
  { id: 12, name: 'Laravel', category: 'Backend', candidates_count: 1 },
  { id: 13, name: 'PHP', category: 'Backend', candidates_count: 1 },
  { id: 14, name: 'Node.js', category: 'Backend', candidates_count: 2 },
  { id: 15, name: 'Python', category: 'Backend', candidates_count: 1 },
  { id: 16, name: 'Django', category: 'Backend', candidates_count: 0 },
  { id: 17, name: 'Go', category: 'Backend', candidates_count: 0 },
  { id: 18, name: 'PostgreSQL', category: 'Database', candidates_count: 2 },
  { id: 19, name: 'MySQL', category: 'Database', candidates_count: 1 },
  { id: 20, name: 'Docker', category: 'DevOps', candidates_count: 3 },
  { id: 21, name: 'Kubernetes', category: 'DevOps', candidates_count: 1 },
  { id: 22, name: 'AWS', category: 'DevOps', candidates_count: 1 },
  { id: 23, name: 'GraphQL', category: 'Backend', candidates_count: 2 },
];

export const INITIAL_ASSESSMENTS: Assessment[] = [
  {
    id: 1,
    skill_id: 1,
    skill_name: 'Flutter',
    title: 'Flutter Core & State Architecture (10-Min Benchmark)',
    duration_minutes: 10,
    passing_score: 80,
    total_questions: 5,
    questions: [
      {
        id: 1,
        question: 'Which state management pattern in Flutter cleanly isolates business logic via Streams & Sinks from UI widgets?',
        options: ['setState', 'BLoC (Business Logic Component)', 'Global static fields', 'InheritedModel only'],
        correct_index: 1,
        explanation: 'BLoC separates business logic into reactive event/state streams, boosting testability and decoupling UI.',
      },
      {
        id: 2,
        question: 'What is the primary performance advantage of marking Flutter widgets with "const" constructors?',
        options: ['Disables garbage collection', 'Short-circuits Element rebuilds by reusing canonical compile-time widget instances', 'Enables WebGL acceleration', 'Required for Hot Reload'],
        correct_index: 1,
        explanation: 'Canonical const instances allow the Flutter framework to skip subtree diffing & rebuilds completely.',
      },
      {
        id: 3,
        question: 'What is the exact 3-tree rendering hierarchy inside Flutter?',
        options: ['RenderObject → Element → Widget', 'Widget → Element → RenderObject', 'Layer → Widget → RenderObject', 'Element → Layer → Widget'],
        correct_index: 1,
        explanation: 'Immutable Widgets inflate into mutable Elements (lifecycle), which drive RenderObjects (constraints, layout, painting).',
      },
      {
        id: 4,
        question: 'How should CPU-intensive JSON parsing or image compression run in Flutter without dropping UI frames?',
        options: ['Future.delayed', 'Isolates / compute()', 'Timer.periodic', 'scheduleMicrotask'],
        correct_index: 1,
        explanation: 'Dart Isolates possess independent memory heaps and event loops so heavy CPU tasks never block the 60/120fps UI Isolate.',
      },
      {
        id: 5,
        question: 'Which StatefulWidget lifecycle method runs exactly once upon insertion into the Element tree?',
        options: ['build()', 'initState()', 'didUpdateWidget()', 'dispose()'],
        correct_index: 1,
        explanation: 'initState() executes once when the State object is created and mounted before the initial build().',
      },
    ],
  },
  {
    id: 2,
    skill_id: 6,
    skill_name: 'React',
    title: 'React 19 & TypeScript Performance Benchmark (10-Min)',
    duration_minutes: 10,
    passing_score: 80,
    total_questions: 5,
    questions: [
      {
        id: 1,
        question: 'What is the primary architectural advantage of React Server Components (RSC)?',
        options: ['Automatic CSS minification', 'Zero client JS bundle footprint for server-only dependencies & direct DB querying', 'Replaces all client event listeners', 'Compiles JSX to WebAssembly'],
        correct_index: 1,
        explanation: 'RSCs execute exclusively on the server and stream rendered payloads without shipping heavy server dependencies to the browser.',
      },
      {
        id: 2,
        question: 'When is useMemo genuinely justified in React production codebases?',
        options: ['Wrapping every primitive string', 'Expensive computations or preserving referential stability passed to memoized children', 'Replacing useEffect', 'Fetching API endpoints'],
        correct_index: 1,
        explanation: 'useMemo avoids redundant costly calculations and unwanted reference churn in dependency arrays.',
      },
      {
        id: 3,
        question: 'What does automatic batching do when multiple setState calls run inside a Promise or setTimeout?',
        options: ['Throws a concurrency warning', 'Combines all updates into a single DOM reconciliation & re-render pass', 'Renders synchronously after each setter', 'Clears previous state'],
        correct_index: 1,
        explanation: 'React 18+ batches state updates uniformly across async callbacks, promises, and timeouts.',
      },
      {
        id: 4,
        question: 'In TypeScript, how does the "satisfies" operator differ from an "as" assertion?',
        options: ['Forces runtime validation', 'Verifies structural compatibility while preserving exact literal inference', 'Disables strict null checks', 'Strips readonly modifiers'],
        correct_index: 1,
        explanation: 'satisfies type-checks an expression against a contract without widening specific property literal types.',
      },
      {
        id: 5,
        question: 'Which hook runs synchronously after DOM mutations but right before the browser paints visually?',
        options: ['useEffect', 'useLayoutEffect', 'useDeferredValue', 'useId'],
        correct_index: 1,
        explanation: 'useLayoutEffect measures or mutates layout synchronously before visual repaint to avoid flicker.',
      },
    ],
  },
  {
    id: 3,
    skill_id: 12,
    skill_name: 'Laravel',
    title: 'Laravel Backend & SQL Architecture Benchmark (10-Min)',
    duration_minutes: 10,
    passing_score: 80,
    total_questions: 5,
    questions: [
      {
        id: 1,
        question: 'In Laravel 11+, where are middleware aliases, routing hooks, and exception handling centralized?',
        options: ['config/app.php', 'bootstrap/app.php via Application::configure()', 'app/Http/Kernel.php', 'public/index.php'],
        correct_index: 1,
        explanation: 'Laravel 11 streamlined the skeleton by unifying middleware, routing, and exceptions inside bootstrap/app.php.',
      },
      {
        id: 2,
        question: 'How do you eliminate N+1 SQL query bottlenecks in Eloquent collections?',
        options: ['Calling $model->fresh()', 'Eager loading relationships using with()', 'Increasing PHP memory_limit', 'Disabling SQLite WAL mode'],
        correct_index: 1,
        explanation: 'with() executes a single eager IN(...) query for all related models instead of querying inside loops.',
      },
      {
        id: 3,
        question: 'What core responsibility do Laravel Form Request classes fulfill?',
        options: ['Rendering Blade views', 'Isolating input validation, authorization gates, and sanitization outside controllers', 'Managing Redis queues', 'Compiling Vite assets'],
        correct_index: 1,
        explanation: 'Form Requests enforce separation of concerns by validating and authorizing requests before hitting controller methods.',
      },
      {
        id: 4,
        question: 'Which cache driver provides sub-millisecond in-memory throughput for concurrent workers?',
        options: ['file', 'Redis', 'database', 'cookie'],
        correct_index: 1,
        explanation: 'Redis keeps hot keys in memory with atomic operations across distributed application instances.',
      },
      {
        id: 5,
        question: 'Why wrap multi-table balance transfers in DB::transaction()?',
        options: ['Compresses table indexes', 'Guarantees ACID atomicity so partial failures roll back cleanly', 'Bypasses foreign key checks', 'Caches SQL plans'],
        correct_index: 1,
        explanation: 'Database transactions guarantee either every ledger mutation commits or none do on exception.',
      },
    ],
  },
  {
    id: 4,
    skill_id: 15,
    skill_name: 'Python',
    title: 'Python FastAPI & Production AI Systems (10-Min)',
    duration_minutes: 10,
    passing_score: 80,
    total_questions: 5,
    questions: [
      {
        id: 1,
        question: 'Why does FastAPI rely heavily on Pydantic v2 models for API endpoints?',
        options: ['To compile Python into Java', 'Automatic high-speed Rust-backed schema validation, serialization, and OpenAPI generation', 'To replace SQLite', 'For CSS bundling'],
        correct_index: 1,
        explanation: 'Pydantic v2 validates request/response schemas at native Rust speed and auto-generates OpenAPI docs.',
      },
      {
        id: 2,
        question: 'What should you avoid inside an "async def" FastAPI endpoint to prevent stalling the event loop?',
        options: ['await httpx.get()', 'Blocking synchronous calls like time.sleep() or heavy un-awaited DB I/O', 'Returning dict payloads', 'Using Pydantic models'],
        correct_index: 1,
        explanation: 'Blocking the asyncio event loop freezes concurrent requests on that worker process.',
      },
      {
        id: 3,
        question: 'In a RAG (Retrieval-Augmented Generation) pipeline, what is the purpose of chunk overlap?',
        options: ['Increases storage billing', 'Preserves semantic context across chunk boundaries so answers are not split', 'Compresses embeddings', 'Disables vector indexing'],
        correct_index: 1,
        explanation: 'Overlapping adjacent chunks preserves continuity when key entities or sentences span a split boundary.',
      },
      {
        id: 4,
        question: 'Which data structure provides O(1) average lookup membership checks in Python?',
        options: ['list', 'tuple', 'set / dict', 'deque'],
        correct_index: 2,
        explanation: 'Hash tables power Python sets and dicts with constant O(1) average-case lookup time.',
      },
      {
        id: 5,
        question: 'Why pin exact dependency versions inside a requirements/lock file for Docker builds?',
        options: ['Faster Wi-Fi', 'Deterministic reproducible builds preventing silent breaking upstream releases', 'Smaller Python bytecode', 'Enables GPU passthrough'],
        correct_index: 1,
        explanation: 'Locking dependencies guarantees staging and production run identical verified package trees.',
      },
    ],
  },
];

function minsAgo(mins: number): string {
  return new Date(Date.now() - mins * 60_000).toISOString();
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

function daysAhead(days: number): string {
  const d = new Date(Date.now() + days * 86_400_000);
  return d.toISOString().split('T')[0];
}

function makeCandidateSkill(
  id: number,
  candidateId: number,
  skillId: number,
  name: string,
  category: string,
  years: number,
  verified: boolean,
  score: number | null
) {
  return {
    skillItem: {
      id: skillId,
      name,
      category,
      pivot: {
        candidate_id: candidateId,
        skill_id: skillId,
        is_verified: verified,
        assessment_score: score,
        years_experience: years,
      },
    },
    candidateSkill: {
      id,
      is_verified: verified,
      assessment_score: score,
      years_experience: years,
      skill: { id: skillId, name, category },
    },
  };
}

function buildSkillsForCandidate(
  candidateId: number,
  defs: { id: number; name: string; cat: string; years: number; verified: boolean; score: number | null }[],
  seedOffset: number
) {
  const built = defs.map((d, idx) =>
    makeCandidateSkill(seedOffset + idx, candidateId, d.id, d.name, d.cat, d.years, d.verified, d.score)
  );
  return {
    skills: built.map((b) => b.skillItem),
    candidate_skills: built.map((b) => b.candidateSkill),
  };
}

export function createInitialCandidates(): Candidate[] {
  const c1Skills = buildSkillsForCandidate(
    1,
    [
      { id: 1, name: 'Flutter', cat: 'Mobile', years: 4, verified: true, score: 95 },
      { id: 5, name: 'Dart', cat: 'Mobile', years: 4, verified: true, score: 92 },
      { id: 2, name: 'React Native', cat: 'Mobile', years: 2, verified: false, score: null },
      { id: 7, name: 'TypeScript', cat: 'Frontend', years: 3, verified: true, score: 88 },
    ],
    10
  );

  const c2Skills = buildSkillsForCandidate(
    2,
    [
      { id: 6, name: 'React', cat: 'Frontend', years: 3, verified: true, score: 96 },
      { id: 7, name: 'TypeScript', cat: 'Frontend', years: 3, verified: true, score: 91 },
      { id: 14, name: 'Node.js', cat: 'Backend', years: 2, verified: true, score: 84 },
      { id: 10, name: 'Tailwind CSS', cat: 'Frontend', years: 3, verified: true, score: 98 },
    ],
    20
  );

  const c3Skills = buildSkillsForCandidate(
    3,
    [
      { id: 12, name: 'Laravel', cat: 'Backend', years: 7, verified: true, score: 98 },
      { id: 13, name: 'PHP', cat: 'Backend', years: 7, verified: true, score: 95 },
      { id: 18, name: 'PostgreSQL', cat: 'Database', years: 5, verified: true, score: 90 },
      { id: 20, name: 'Docker', cat: 'DevOps', years: 4, verified: false, score: null },
    ],
    30
  );

  const c4Skills = buildSkillsForCandidate(
    4,
    [
      { id: 1, name: 'Flutter', cat: 'Mobile', years: 3, verified: true, score: 90 },
      { id: 5, name: 'Dart', cat: 'Mobile', years: 3, verified: true, score: 88 },
      { id: 23, name: 'GraphQL', cat: 'Backend', years: 2, verified: false, score: null },
    ],
    40
  );

  const c5Skills = buildSkillsForCandidate(
    5,
    [
      { id: 6, name: 'React', cat: 'Frontend', years: 2, verified: true, score: 86 },
      { id: 7, name: 'TypeScript', cat: 'Frontend', years: 2, verified: false, score: null },
      { id: 10, name: 'Tailwind CSS', cat: 'Frontend', years: 2, verified: true, score: 94 },
    ],
    50
  );

  const c6Skills = buildSkillsForCandidate(
    6,
    [
      { id: 20, name: 'Docker', cat: 'DevOps', years: 5, verified: true, score: 94 },
      { id: 21, name: 'Kubernetes', cat: 'DevOps', years: 4, verified: true, score: 90 },
      { id: 22, name: 'AWS', cat: 'DevOps', years: 5, verified: true, score: 95 },
    ],
    60
  );

  const c7Skills = buildSkillsForCandidate(
    7,
    [
      { id: 15, name: 'Python', cat: 'Backend', years: 3, verified: true, score: 92 },
      { id: 18, name: 'PostgreSQL', cat: 'Database', years: 3, verified: false, score: null },
      { id: 20, name: 'Docker', cat: 'DevOps', years: 2, verified: false, score: null },
    ],
    70
  );

  const c8Skills = buildSkillsForCandidate(
    8,
    [
      { id: 6, name: 'React', cat: 'Frontend', years: 4, verified: true, score: 93 },
      { id: 2, name: 'React Native', cat: 'Mobile', years: 3, verified: true, score: 89 },
      { id: 7, name: 'TypeScript', cat: 'Frontend', years: 4, verified: true, score: 94 },
    ],
    80
  );

  return [
    {
      id: 1,
      candidate_code: 'CND-804',
      name: 'Ahmed Mansour',
      email: 'ahmed.mansour.dev@gmail.com',
      phone: '+20 100 248 9112',
      title: 'Senior Flutter & Mobile Architect',
      bio: 'Senior Flutter Engineer with 4+ years architecting high-scale fintech & delivery mobile apps. Expert in BLoC, Clean Architecture, CI/CD, and native Android/iOS integration. Delivered 6 production apps on App Store & Google Play.',
      years_of_experience: 4,
      location: 'Cairo, Egypt',
      work_mode: 'remote',
      expected_salary: 3500,
      currency: 'USD',
      notice_period: 'Immediate',
      is_available_immediately: true,
      avatar_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80',
      gender: 'male',
      age: 28,
      video_intro_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      is_top_talent: true,
      profile_views_count: 148,
      last_active_at: minsAgo(12),
      ...c1Skills,
      past_projects: [
        {
          id: 1,
          title: 'PayNest Mobile Fintech Wallet',
          description: 'Architected a PCI-DSS compliant cross-platform wallet handling 50k+ daily transactions with biometric auth & offline QR sync.',
          tech_stack: ['Flutter', 'BLoC', 'Dart', 'GraphQL'],
          live_url: 'https://github.com/flutter/samples',
          github_url: 'https://github.com/flutter/samples',
        },
        {
          id: 2,
          title: 'CairoDelivery Express App',
          description: 'Real-time GPS delivery tracking app using Google Maps SDK and WebSockets with sub-second driver dispatch.',
          tech_stack: ['Flutter', 'Firebase', 'Google Maps'],
          live_url: 'https://github.com/flutter/flutter',
          github_url: 'https://github.com/flutter/flutter',
        },
      ],
    },
    {
      id: 2,
      candidate_code: 'CND-512',
      name: 'Layla Al-Amri',
      email: 'layla.alamri@techsaudi.org',
      phone: '+966 50 123 4567',
      title: 'Full-Stack React & Node Engineer',
      bio: 'Passionate full-stack developer based in Riyadh with 3 years experience building scalable SaaS dashboards with React 19, Next.js, and TypeScript. Keen eye for UI/UX and micro-frontends.',
      years_of_experience: 3,
      location: 'Riyadh, Saudi Arabia',
      work_mode: 'hybrid',
      expected_salary: 4800,
      currency: 'USD',
      notice_period: 'Immediate',
      is_available_immediately: true,
      avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
      gender: 'female',
      age: 26,
      video_intro_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      is_top_talent: true,
      profile_views_count: 195,
      last_active_at: hoursAgo(1),
      ...c2Skills,
      past_projects: [
        {
          id: 3,
          title: 'Riyadh Logistics Analytics Dashboard',
          description: 'Real-time telemetry dashboard for 2,000 commercial fleet vehicles with automated route anomaly alerts.',
          tech_stack: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
          live_url: 'https://react.dev',
          github_url: 'https://github.com/facebook/react',
        },
      ],
    },
    {
      id: 3,
      candidate_code: 'CND-309',
      name: 'Omar El-Sayed',
      email: 'omar.sayed@cairocode.io',
      phone: '+20 112 555 8890',
      title: 'Principal Backend Laravel & Cloud Architect',
      bio: '7+ years crafting enterprise backends, high-concurrency APIs, and microservices in Laravel and PostgreSQL. Experienced in distributed queues, Docker orchestration, and payments processing.',
      years_of_experience: 7,
      location: 'Cairo, Egypt',
      work_mode: 'remote',
      expected_salary: 4500,
      currency: 'USD',
      notice_period: '15 days',
      is_available_immediately: false,
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      gender: 'male',
      age: 32,
      video_intro_url: null,
      is_top_talent: false,
      profile_views_count: 112,
      last_active_at: minsAgo(45),
      ...c3Skills,
      past_projects: [
        {
          id: 4,
          title: 'Enterprise HR & Payroll Engine',
          description: 'Core multi-tenant payroll engine automating tax withholdings and banking salary transfers for 40 enterprise clients.',
          tech_stack: ['Laravel', 'PostgreSQL', 'Redis', 'Docker'],
          live_url: 'https://laravel.com',
          github_url: 'https://github.com/laravel/laravel',
        },
      ],
    },
    {
      id: 4,
      candidate_code: 'CND-771',
      name: 'Fatima Al-Zahra',
      email: 'fatima.zahra@dubaiinnovate.ae',
      phone: '+971 52 987 6543',
      title: 'Mobile Flutter Developer',
      bio: 'Flutter developer with 3 years dedicated mobile experience. Specializes in fluid animations, offline-first SQLite synchronization, and seamless REST/GraphQL integration.',
      years_of_experience: 3,
      location: 'Dubai, UAE',
      work_mode: 'remote',
      expected_salary: 3800,
      currency: 'USD',
      notice_period: 'Immediate',
      is_available_immediately: true,
      avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
      gender: 'female',
      age: 25,
      video_intro_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      is_top_talent: true,
      profile_views_count: 210,
      last_active_at: minsAgo(5),
      ...c4Skills,
      past_projects: [
        {
          id: 5,
          title: 'E-Commerce Marketplace App',
          description: 'High-converting mobile storefront with integrated Apple Pay and Google Pay and 4.8 star average review rating.',
          tech_stack: ['Flutter', 'Dart', 'Stripe'],
          live_url: 'https://flutter.dev',
          github_url: 'https://github.com/flutter/flutter',
        },
      ],
    },
    {
      id: 5,
      candidate_code: 'CND-142',
      name: 'Tarek Hassan',
      email: 'tarek.hassan@alexdev.org',
      phone: '+20 122 345 6789',
      title: 'React & Frontend UI Engineer',
      bio: 'Frontend specialist with 2 years of proven experience crafting performant React web applications. Passionate about accessibility, RTL localization, and Tailwind CSS design systems.',
      years_of_experience: 2,
      location: 'Alexandria, Egypt',
      work_mode: 'remote',
      expected_salary: 2200,
      currency: 'USD',
      notice_period: 'Immediate',
      is_available_immediately: true,
      avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
      gender: 'male',
      age: 24,
      video_intro_url: null,
      is_top_talent: false,
      profile_views_count: 84,
      last_active_at: hoursAgo(3),
      ...c5Skills,
      past_projects: [
        {
          id: 6,
          title: 'DevCommunity Alexandria Portal',
          description: 'Community hub with event booking, workshop live streams, and interactive developer profiles.',
          tech_stack: ['React', 'Tailwind CSS', 'Vite'],
          live_url: 'https://tailwindcss.com',
          github_url: 'https://github.com/tailwindlabs/tailwindcss',
        },
      ],
    },
    {
      id: 6,
      candidate_code: 'CND-620',
      name: 'Sarah Jenkins',
      email: 'sarah.jenkins@cloudglobal.net',
      phone: '+44 7700 900123',
      title: 'Senior DevOps & Site Reliability Engineer',
      bio: '5+ years building zero-downtime CI/CD pipelines, Kubernetes clusters, and multi-region AWS cloud infrastructure.',
      years_of_experience: 5,
      location: 'London, UK',
      work_mode: 'remote',
      expected_salary: 6000,
      currency: 'USD',
      notice_period: '1 month',
      is_available_immediately: false,
      avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
      gender: 'female',
      age: 30,
      video_intro_url: null,
      is_top_talent: true,
      profile_views_count: 170,
      last_active_at: hoursAgo(6),
      ...c6Skills,
      past_projects: [
        {
          id: 7,
          title: 'Kubernetes Multi-Cluster Deployer',
          description: 'Automated GitOps pipeline deploying 40 microservices across EKS with automated blue-green rollback triggers.',
          tech_stack: ['Kubernetes', 'ArgoCD', 'Terraform', 'AWS'],
          live_url: 'https://kubernetes.io',
          github_url: 'https://github.com/kubernetes/kubernetes',
        },
      ],
    },
    {
      id: 7,
      candidate_code: 'CND-415',
      name: 'Youssef Mostafa',
      email: 'youssef.mostafa@cairocloud.org',
      phone: '+20 101 889 0012',
      title: 'Python & AI Systems Engineer',
      bio: 'Machine learning & backend engineer with 3 years building Arabic/English NLP pipelines and LLM RAG engines using Python, FastAPI, and PostgreSQL.',
      years_of_experience: 3,
      location: 'Cairo, Egypt',
      work_mode: 'hybrid',
      expected_salary: 3200,
      currency: 'USD',
      notice_period: 'Immediate',
      is_available_immediately: true,
      avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80',
      gender: 'male',
      age: 27,
      video_intro_url: null,
      is_top_talent: false,
      profile_views_count: 96,
      last_active_at: minsAgo(18),
      ...c7Skills,
      past_projects: [
        {
          id: 8,
          title: 'Multilingual Talent Parser API',
          description: 'FastAPI microservice extracting structured competencies and career timelines from Arabic & English portfolios.',
          tech_stack: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
          live_url: 'https://fastapi.tiangolo.com',
          github_url: 'https://github.com/tiangolo/fastapi',
        },
      ],
    },
    {
      id: 8,
      candidate_code: 'CND-933',
      name: 'Nourhan Ibrahim',
      email: 'nourhan.ibrahim@ammanleads.jo',
      phone: '+962 79 123 4567',
      title: 'Senior React & Mobile Developer',
      bio: 'Senior developer with 4 years experience in cross-platform mobile apps with React Native and modern web SPAs with React 19 & Next.js.',
      years_of_experience: 4,
      location: 'Amman, Jordan',
      work_mode: 'remote',
      expected_salary: 3600,
      currency: 'USD',
      notice_period: 'Immediate',
      is_available_immediately: true,
      avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
      gender: 'female',
      age: 29,
      video_intro_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
      is_top_talent: true,
      profile_views_count: 230,
      last_active_at: minsAgo(2),
      ...c8Skills,
      past_projects: [
        {
          id: 9,
          title: 'MedPortal Telehealth App',
          description: 'Telemedicine platform connecting patients with certified specialists with encrypted WebRTC video calling.',
          tech_stack: ['React Native', 'WebRTC', 'Node.js'],
          live_url: 'https://reactnative.dev',
          github_url: 'https://github.com/facebook/react-native',
        },
      ],
    },
  ];
}

export function createInitialInterviews(): Interview[] {
  return [
    {
      id: 1,
      candidate_id: 1,
      employer_name: 'TechNova Solutions',
      employer_email: 'hiring@technova.com',
      job_title: 'Lead Flutter Architect',
      interview_mode: 'online',
      location_or_link: 'https://meet.google.com/injaz-technova-room',
      notes: 'أعجبت لجنة التوظيف بمعمارية تطبيق PayNest والنتائج الموثقة في Flutter (95%). يسعدنا مقابلتك لمناقشة قيادة فريق الموبايل.',
      status: 'pending',
      proposed_slots: [
        {
          id: 's1',
          date: daysAhead(2),
          time: '02:00 PM (GMT+2)',
          label: `${daysAhead(2)} — 02:00 PM`,
        },
        {
          id: 's2',
          date: daysAhead(3),
          time: '11:30 AM (GMT+2)',
          label: `${daysAhead(3)} — 11:30 AM`,
        },
        {
          id: 's3',
          date: daysAhead(4),
          time: '04:00 PM (GMT+2)',
          label: `${daysAhead(4)} — 04:00 PM`,
        },
      ],
      selected_slot: null,
      created_at: hoursAgo(2),
    },
    {
      id: 2,
      candidate_id: 1,
      employer_name: 'Apex Cloud Labs',
      employer_email: 'careers@apexcloud.io',
      job_title: 'Senior Mobile Engineer',
      interview_mode: 'office',
      location_or_link: 'برج نايل سيتي، الدور 14، كورنيش النيل، القاهرة',
      notes: 'مقابلة تقنية مباشرة مع المدير التقني (CTO) ورئيس هندسة تطبيقات الموبايل.',
      status: 'accepted',
      proposed_slots: [
        {
          id: 'p1',
          date: daysAhead(5),
          time: '01:00 PM (GMT+2)',
          label: `${daysAhead(5)} — 01:00 PM`,
        },
      ],
      selected_slot: {
        id: 'p1',
        date: daysAhead(5),
        time: '01:00 PM (GMT+2)',
        label: `${daysAhead(5)} — 01:00 PM`,
      },
      created_at: hoursAgo(24),
    },
  ];
}

export function createInitialAnalytics(): Record<number, { search_query: string; count: number }[]> {
  return {
    1: [
      { search_query: 'مطور Flutter خبرة 3 سنوات في القاهرة متاح فوراً', count: 14 },
      { search_query: 'Flutter developer Cairo immediate', count: 9 },
      { search_query: 'Senior Mobile Architect remote', count: 5 },
    ],
    2: [
      { search_query: 'React developer Riyadh', count: 11 },
      { search_query: 'Full-stack TypeScript engineer', count: 7 },
    ],
    4: [
      { search_query: 'Flutter Dubai remote', count: 12 },
    ],
  };
}
