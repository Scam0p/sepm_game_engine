import type {
  GameState,
  Round1Question,
  Round2Category,
  Round2Question,
  Round3Question,
  Round3RuntimeState,
  Team,
} from '../types/game'

export const TEAM_COLOR_PALETTE = [
  '#DE0202', // Powerhouse Red
  '#2563EB', // Electric Blue
  '#F5B82E', // Studio Gold
  '#10B981', // Broadcast Emerald
  '#F97316', // Amber Flare
  '#06B6D4', // Cyan Tally
] as const

export function createDefaultTeams(count: 3 | 4 = 4): Team[] {
  const presets: Array<{ id: string; name: string; color: string }> = [
    { id: 'team-1', name: 'Team Alpha', color: TEAM_COLOR_PALETTE[0] },
    { id: 'team-2', name: 'Team Bravo', color: TEAM_COLOR_PALETTE[1] },
    { id: 'team-3', name: 'Team Charlie', color: TEAM_COLOR_PALETTE[2] },
    { id: 'team-4', name: 'Team Delta', color: TEAM_COLOR_PALETTE[3] },
  ]
  return presets.slice(0, count).map((team) => ({
    ...team,
    round1Score: 0,
    round2Score: 0,
    round3Score: 0,
  }))
}

export const DEFAULT_ROUND1_QUESTIONS: Round1Question[] = [
  {
    id: 'r1-q1',
    prompt: 'Name a primary reason why software project cost estimates fail in practice.',
    answers: [
      { id: 'r1-q1-a1', text: 'Scope Creep & Uncontrolled Changes', points: 35 },
      { id: 'r1-q1-a2', text: 'Optimism Bias / Underestimating Complexity', points: 25 },
      { id: 'r1-q1-a3', text: 'Unclear or Incomplete Requirements', points: 20 },
      { id: 'r1-q1-a4', text: 'Ignoring Integration & Testing Effort', points: 12 },
      { id: 'r1-q1-a5', text: 'Unplanned Staff Turnover or Skill Gaps', points: 8 },
    ],
  },
  {
    id: 'r1-q2',
    prompt: 'Name an essential element included in a software project Risk Register.',
    answers: [
      { id: 'r1-q2-a1', text: 'Risk Probability / Likelihood Score', points: 32 },
      { id: 'r1-q2-a2', text: 'Impact / Severity Rating', points: 28 },
      { id: 'r1-q2-a3', text: 'Mitigation & Contingency Plan', points: 20 },
      { id: 'r1-q2-a4', text: 'Assigned Risk Owner', points: 12 },
      { id: 'r1-q2-a5', text: 'Risk Trigger / Early Warning Indicator', points: 8 },
    ],
  },
  {
    id: 'r1-q3',
    prompt: 'Name a widely used software size or effort estimation technique.',
    answers: [
      { id: 'r1-q3-a1', text: 'COCOMO (Constructive Cost Model)', points: 34 },
      { id: 'r1-q3-a2', text: 'Function Point Analysis (FPA)', points: 26 },
      { id: 'r1-q3-a3', text: 'Planning Poker / Story Points', points: 18 },
      { id: 'r1-q3-a4', text: 'PERT / Three-Point Estimation', points: 14 },
      { id: 'r1-q3-a5', text: 'Expert Judgment / Delphi Method', points: 8 },
    ],
  },
  {
    id: 'r1-q4',
    prompt: 'Name a cost driver category evaluated in Intermediate COCOMO.',
    answers: [
      { id: 'r1-q4-a1', text: 'Personnel Capability & Experience', points: 32 },
      { id: 'r1-q4-a2', text: 'Product Reliability & Complexity', points: 26 },
      { id: 'r1-q4-a3', text: 'Computer / Execution & Storage Constraints', points: 18 },
      { id: 'r1-q4-a4', text: 'Required Development Schedule', points: 14 },
      { id: 'r1-q4-a5', text: 'Modern Software Tools & Practices', points: 10 },
    ],
  },
  {
    id: 'r1-q5',
    prompt: 'Name a classic risk response strategy in project risk management.',
    answers: [
      { id: 'r1-q5-a1', text: 'Risk Mitigation (Reduce Impact or Likelihood)', points: 36 },
      { id: 'r1-q5-a2', text: 'Risk Avoidance (Eliminate Threat)', points: 24 },
      { id: 'r1-q5-a3', text: 'Risk Transfer (Outsource / Insurance)', points: 18 },
      { id: 'r1-q5-a4', text: 'Risk Acceptance (Monitor & Reserve)', points: 14 },
      { id: 'r1-q5-a5', text: 'Contingency / Fallback Planning', points: 8 },
    ],
  },
  {
    id: 'r1-q6',
    prompt: 'Name a factor that reduces productivity when adding developers to a late project.',
    answers: [
      { id: 'r1-q6-a1', text: 'Communication Overhead (n(n-1)/2 Channels)', points: 38 },
      { id: 'r1-q6-a2', text: 'Onboarding & Mentoring Time Drain', points: 26 },
      { id: 'r1-q6-a3', text: 'Task Partitioning Limits / Sequential Dependencies', points: 16 },
      { id: 'r1-q6-a4', text: 'Merge Conflicts & Integration Rework', points: 12 },
      { id: 'r1-q6-a5', text: 'Knowledge Ramp-Up Delay', points: 8 },
    ],
  },
  {
    id: 'r1-q7',
    prompt: 'Name a metric tracked to monitor schedule and cost health during execution.',
    answers: [
      { id: 'r1-q7-a1', text: 'Schedule Variance (SV) / SPI', points: 32 },
      { id: 'r1-q7-a2', text: 'Cost Variance (CV) / CPI', points: 28 },
      { id: 'r1-q7-a3', text: 'Burn-down / Burn-up Velocity', points: 18 },
      { id: 'r1-q7-a4', text: 'Defect Density / Escape Rate', points: 14 },
      { id: 'r1-q7-a5', text: 'Earned Value (EV) vs Planned Value (PV)', points: 8 },
    ],
  },
  {
    id: 'r1-q8',
    prompt: 'Name a major challenge when estimating Agile software projects.',
    answers: [
      { id: 'r1-q8-a1', text: 'Evolving Backlog & Changing Priorities', points: 34 },
      { id: 'r1-q8-a2', text: 'Inconsistent Story Point Calibration', points: 26 },
      { id: 'r1-q8-a3', text: 'Hidden Technical Debt & Refactoring', points: 18 },
      { id: 'r1-q8-a4', text: 'External Vendor or API Dependencies', points: 12 },
      { id: 'r1-q8-a5', text: 'Converting Velocity to Fixed Budgets', points: 10 },
    ],
  },
]

export const DEFAULT_ROUND2_CATEGORIES: Round2Category[] = [
  { id: 'cat-basics', title: 'Estimation Basics' },
  { id: 'cat-techniques', title: 'Estimation Techniques' },
  { id: 'cat-cocomo', title: 'COCOMO & Sizing' },
  { id: 'cat-risk', title: 'Risk Management' },
]

export const DEFAULT_ROUND2_QUESTIONS: Round2Question[] = [
  // Category 1: Estimation Basics
  {
    id: 'r2-basics-100',
    categoryId: 'cat-basics',
    points: 100,
    prompt:
      'What does the "Cone of Uncertainty" illustrate as a software project progresses from initial concept to product completion?',
    answer: 'Estimation error/variance narrows significantly as project scope and design become clearer.',
    explanation: 'Early concept estimates can vary by 4x (-75% to +300%) before converging near actual cost.',
    isCalculation: false,
  },
  {
    id: 'r2-basics-200',
    categoryId: 'cat-basics',
    points: 200,
    prompt:
      'Explain the difference between a software "Effort" estimate and a "Duration" (Schedule) estimate.',
    answer: 'Effort measures total labor (person-months), whereas Duration measures elapsed calendar time.',
    explanation: 'Adding staff rarely compresses duration linearly due to coordination overhead.',
    isCalculation: false,
  },
  {
    id: 'r2-basics-300',
    categoryId: 'cat-basics',
    points: 300,
    prompt:
      'A project team of 4 engineers completes 320 Story Points across 8 two-week sprints. What is the team velocity in points per sprint, and how many more sprints are needed for 120 remaining points?',
    answer: 'Velocity = 40 points/sprint; 3 more sprints needed.',
    explanation: '320 / 8 = 40 pts/sprint. 120 / 40 = 3 sprints.',
    isCalculation: true,
  },
  {
    id: 'r2-basics-400',
    categoryId: 'cat-basics',
    points: 400,
    prompt:
      'According to Brooks’ Law, adding manpower to a late software project makes it later. If team size increases from 5 to 8 developers, how many new two-way communication channels are added?',
    answer: '18 new communication channels (from 10 up to 28).',
    explanation: 'Channels = n(n-1)/2. For n=5: 10. For n=8: 28. Difference = 18.',
    isCalculation: true,
  },

  // Category 2: Estimation Techniques
  {
    id: 'r2-tech-100',
    categoryId: 'cat-techniques',
    points: 100,
    prompt:
      'Which consensus-based Agile estimation technique uses a physical or digital deck of modified Fibonacci cards to prevent anchoring bias?',
    answer: 'Planning Poker.',
    explanation: 'Simultaneous card reveal prevents senior voices from anchoring teammates before discussion.',
    isCalculation: false,
  },
  {
    id: 'r2-tech-200',
    categoryId: 'cat-techniques',
    points: 200,
    prompt:
      'In the Wideband Delphi technique, why do experts submit their initial effort estimates anonymously across multiple rounds?',
    answer: 'To avoid bandwagon effect and dominance by loud or senior participants.',
    explanation: 'A facilitator aggregates estimates and shares rationale between rounds until consensus forms.',
    isCalculation: false,
  },
  {
    id: 'r2-tech-300',
    categoryId: 'cat-techniques',
    points: 300,
    prompt:
      'Using PERT three-point estimation: Optimistic = 10 days, Most Likely = 16 days, Pessimistic = 34 days. Calculate the Expected Duration (Te) and Standard Deviation (SD).',
    answer: 'Te = 18 days, SD = 4 days.',
    explanation: 'Te = (10 + 4(16) + 34) / 6 = 108 / 6 = 18. SD = (34 - 10) / 6 = 4.',
    isCalculation: true,
  },
  {
    id: 'r2-tech-400',
    categoryId: 'cat-techniques',
    points: 400,
    prompt:
      'A module has Unadjusted Function Points (UFP) = 200 and Total Degree of Influence (TDI) = 45. Using VAF = 0.65 + (0.01 × TDI), calculate the Adjusted Function Points (AFP).',
    answer: 'AFP = 220 Function Points.',
    explanation: 'VAF = 0.65 + 0.45 = 1.10. AFP = 200 × 1.10 = 220.',
    isCalculation: true,
  },

  // Category 3: COCOMO & Sizing
  {
    id: 'r2-cocomo-100',
    categoryId: 'cat-cocomo',
    points: 100,
    prompt:
      'Name the three project modes defined in Barry Boehm’s original Basic COCOMO (1981) model.',
    answer: 'Organic, Semi-Detached, and Embedded.',
    explanation: 'Organic = small familiar teams; Semi-Detached = mixed complexity; Embedded = tight hardware/real-time constraints.',
    isCalculation: false,
  },
  {
    id: 'r2-cocomo-200',
    categoryId: 'cat-cocomo',
    points: 200,
    prompt:
      'Why is Function Point Analysis (FPA) often preferred over Source Lines of Code (SLOC) during early project estimation?',
    answer: 'Function Points measure user-visible functionality independently of programming language or coding style.',
    explanation: 'SLOC varies drastically between Python, Java, and Assembly and is hard to know before design.',
    isCalculation: false,
  },
  {
    id: 'r2-cocomo-300',
    categoryId: 'cat-cocomo',
    points: 300,
    prompt:
      'In Basic COCOMO Organic mode, Effort E = 2.4 × (KLOC)^1.05 and Time T = 2.5 × (E)^0.38. If KLOC = 10 and 10^1.05 ≈ 11.22, compute the Effort E (in person-months, rounded to 1 decimal).',
    answer: 'E ≈ 26.9 Person-Months.',
    explanation: '2.4 × 11.22 = 26.928 Person-Months.',
    isCalculation: true,
  },
  {
    id: 'r2-cocomo-400',
    categoryId: 'cat-cocomo',
    points: 400,
    prompt:
      'In Intermediate COCOMO, nominal Effort = 40 Person-Months. Three cost drivers apply: High Reliability (1.15), High Analyst Capability (0.86), and Modern Tools (0.91). Calculate the Effort Adjustment Factor (EAF) and Adjusted Effort (rounded to 1 decimal).',
    answer: 'EAF ≈ 0.90; Adjusted Effort = 36.0 Person-Months.',
    explanation: '1.15 × 0.86 × 0.91 = 0.89999 ≈ 0.90. 40 × 0.90 = 36.0 Person-Months.',
    isCalculation: true,
  },

  // Category 4: Risk Management
  {
    id: 'r2-risk-100',
    categoryId: 'cat-risk',
    points: 100,
    prompt:
      'In Barry Boehm’s Spiral Model, what distinguishes each outer loop from traditional Waterfall phases?',
    answer: 'Explicit Risk Analysis & Prototyping precedes every engineering cycle.',
    explanation: 'High-risk requirements are resolved early via prototypes before committing full build effort.',
    isCalculation: false,
  },
  {
    id: 'r2-risk-200',
    categoryId: 'cat-risk',
    points: 200,
    prompt:
      'Contrast "Mitigation" vs "Contingency" plans when managing a critical database outage risk.',
    answer: 'Mitigation acts before the risk occurs to lower probability/impact; Contingency is executed only after the risk triggers.',
    explanation: 'Example: Redundant replicas = mitigation; Disaster failover runbook = contingency.',
    isCalculation: false,
  },
  {
    id: 'r2-risk-300',
    categoryId: 'cat-risk',
    points: 300,
    prompt:
      'Calculate the total Risk Exposure (EMV) for two risks: Risk A has 40% probability and $50,000 loss; Risk B has 15% probability and $80,000 loss.',
    answer: 'Total Risk Exposure = $32,000.',
    explanation: 'Risk A = 0.40 × $50,000 = $20,000. Risk B = 0.15 × $80,000 = $12,000. Total = $32,000.',
    isCalculation: true,
  },
  {
    id: 'r2-risk-400',
    categoryId: 'cat-risk',
    points: 400,
    prompt:
      'During Earned Value Management (EVM), Planned Value (PV) = $100,000, Earned Value (EV) = $80,000, and Actual Cost (AC) = $96,000. Compute both SPI and CPI, and diagnose project status.',
    answer: 'SPI = 0.80 (Behind Schedule), CPI = 0.83 (Over Budget).',
    explanation: 'SPI = EV/PV = 80k/100k = 0.80. CPI = EV/AC = 80k/96k = 0.833.',
    isCalculation: true,
  },
]

export const DEFAULT_ROUND3_QUESTIONS: Round3Question[] = [
  // Match 1 Question Set (6 Questions — alternating Team 1 & Team 2)
  {
    id: 'r3-m1-q1',
    matchSet: 1,
    prompt:
      'In PERT estimation, which formula calculates the Expected Time (Te) using Optimistic (O), Most Likely (M), and Pessimistic (P) estimates?',
    options: {
      A: '(O + M + P) / 3',
      B: '(O + 4M + P) / 6',
      C: '(O + 2M + P) / 4',
      D: '(P - O) / 6',
    },
    correctOption: 'B',
    explanation: 'PERT weights the Most Likely estimate 4× over Optimistic and Pessimistic.',
  },
  {
    id: 'r3-m1-q2',
    matchSet: 1,
    prompt:
      'Which COCOMO II model is specifically designed for early prototyping and applications assembled from reusable GUI components?',
    options: {
      A: 'Post-Architecture Model',
      B: 'Early Design Model',
      C: 'Application Composition Model',
      D: 'Basic Embedded Model',
    },
    correctOption: 'C',
    explanation: 'Application Composition uses Object Points for rapid UI/prototype assembly.',
  },
  {
    id: 'r3-m1-q3',
    matchSet: 1,
    prompt:
      'A software project has Planned Value (PV) = $50,000 and Earned Value (EV) = $60,000. What is the Schedule Performance Index (SPI)?',
    options: {
      A: '0.83',
      B: '1.00',
      C: '1.20',
      D: '1.50',
    },
    correctOption: 'C',
    explanation: 'SPI = EV / PV = 60,000 / 50,000 = 1.20 (ahead of schedule).',
  },
  {
    id: 'r3-m1-q4',
    matchSet: 1,
    prompt:
      'In Function Point Analysis, how many General System Characteristics (GSCs) determine the Value Adjustment Factor (VAF)?',
    options: {
      A: '5 characteristics',
      B: '10 characteristics',
      C: '14 characteristics',
      D: '17 characteristics',
    },
    correctOption: 'C',
    explanation: '14 GSCs rated 0–5 produce TDI (0–70) for VAF = 0.65 + 0.01 × TDI.',
  },
  {
    id: 'r3-m1-q5',
    matchSet: 1,
    prompt:
      'Which Critical Path Method (CPM) metric measures how long an activity can be delayed without delaying the entire project end date?',
    options: {
      A: 'Total Float (Slack)',
      B: 'Burn Rate',
      C: 'Cost Variance',
      D: 'Scope Baseline',
    },
    correctOption: 'A',
    explanation: 'Total Float = Late Start - Early Start; critical path tasks have zero float.',
  },
  {
    id: 'r3-m1-q6',
    matchSet: 1,
    prompt:
      'Which risk response strategy involves moving legal or financial liability for a threat to an external vendor or insurer?',
    options: {
      A: 'Risk Acceptance',
      B: 'Risk Avoidance',
      C: 'Risk Mitigation',
      D: 'Risk Transfer',
    },
    correctOption: 'D',
    explanation: 'Risk Transfer shifts financial responsibility (e.g., fixed-price contract or insurance).',
  },

  // Match 2 Question Set (6 Questions — alternating Team 3 & Team 4)
  {
    id: 'r3-m2-q1',
    matchSet: 2,
    prompt:
      'According to Parkinson’s Law in software scheduling, what tends to happen when a task is given an overly generous time buffer?',
    options: {
      A: 'Developers finish early and reduce scope',
      B: 'Work expands to fill the time available for its completion',
      C: 'Defect rates double automatically',
      D: 'Velocity becomes predictable',
    },
    correctOption: 'B',
    explanation: 'Parkinson’s Law warns that hidden buffers are often consumed without early delivery.',
  },
  {
    id: 'r3-m2-q2',
    matchSet: 2,
    prompt:
      'In Basic COCOMO, which mode fits a tightly constrained real-time flight-control or medical-device software system?',
    options: {
      A: 'Organic Mode',
      B: 'Semi-Detached Mode',
      C: 'Embedded Mode',
      D: 'Agile Sprint Mode',
    },
    correctOption: 'C',
    explanation: 'Embedded mode handles strict hardware, operational, and real-time constraints.',
  },
  {
    id: 'r3-m2-q3',
    matchSet: 2,
    prompt:
      'If a project risk has a 25% probability of occurring and a potential financial impact of $120,000, what is its Expected Monetary Value (Risk Exposure)?',
    options: {
      A: '$15,000',
      B: '$30,000',
      C: '$48,000',
      D: '$90,000',
    },
    correctOption: 'B',
    explanation: 'Risk Exposure = Probability × Impact = 0.25 × $120,000 = $30,000.',
  },
  {
    id: 'r3-m2-q4',
    matchSet: 2,
    prompt:
      'In Earned Value Management, when Cost Performance Index (CPI) is 0.75, what does that indicate about project spending?',
    options: {
      A: 'The project is 25% under budget',
      B: 'The project is delivering only $0.75 of value per $1.00 spent',
      C: 'The project is 75% complete',
      D: 'Schedule variance is positive',
    },
    correctOption: 'B',
    explanation: 'CPI < 1.0 indicates a cost overrun: EV is less than Actual Cost.',
  },
  {
    id: 'r3-m2-q5',
    matchSet: 2,
    prompt:
      'Why do Agile teams use the modified Fibonacci sequence (1, 2, 3, 5, 8, 13, 21) for Story Point estimation?',
    options: {
      A: 'To convert points directly into exact calendar hours',
      B: 'To reflect increasing uncertainty as task size grows',
      C: 'To limit sprint velocity to 21 points',
      D: 'To calculate COCOMO effort multipliers',
    },
    correctOption: 'B',
    explanation: 'Wider gaps between larger numbers prevent false precision on complex stories.',
  },
  {
    id: 'r3-m2-q6',
    matchSet: 2,
    prompt:
      'In a Work Breakdown Structure (WBS), what is the "100% Rule"?',
    options: {
      A: 'Every sprint must finish 100% of backlog items',
      B: 'The WBS includes 100% of the work defined by the project scope and nothing outside it',
      C: 'All developers work 100% on a single module',
      D: '100% of risks must be avoided before coding begins',
    },
    correctOption: 'B',
    explanation: 'Child elements at every WBS level must sum completely to 100% of their parent scope.',
  },
]

export function createInitialRound3State(teams: Team[]): Round3RuntimeState {
  const t1 = teams[0]?.id ?? 'team-1'
  const t2 = teams[1]?.id ?? 'team-2'
  const t3 = teams[2]?.id ?? teams[0]?.id ?? 'team-3'
  const t4 = teams[3]?.id ?? teams[1]?.id ?? 'team-4'
  return {
    activeMatch: 1,
    phase: 'quiz',
    questionIndex: 0,
    pot: 0,
    selectedOption: null,
    answerChecked: false,
    lastAnswerCorrect: null,
    match1Teams: [t1, t2],
    match2Teams: [t3, t4],
    teamADecision: null,
    teamBDecision: null,
    matchOutcomes: {},
  }
}

export function createInitialGameState(): GameState {
  const teams = createDefaultTeams(4)
  return {
    schemaVersion: 1,
    revision: 1,
    updatedAt: Date.now(),
    stage: 'home',
    fullscreenScoreboard: false,
    teams,
    activeTeamId: teams[0].id,
    round1Questions: DEFAULT_ROUND1_QUESTIONS.map((q) => ({
      ...q,
      answers: q.answers.map((a) => ({ ...a })),
    })),
    round1: {
      currentQuestionIndex: 0,
      revealedSlotIds: [],
      matchedSlotIds: [],
      stealTeamId: null,
      stealAttempted: false,
      pointsAwarded: false,
      lastFeedback: null,
    },
    round2Categories: DEFAULT_ROUND2_CATEGORIES.map((c) => ({ ...c })),
    round2Questions: DEFAULT_ROUND2_QUESTIONS.map((q) => ({ ...q })),
    round2: {
      activeQuestionId: null,
      answerRevealed: false,
      phase: 'board',
      stealTeamId: null,
      resolutionMessage: null,
      resolutionOutcome: null,
      played: {},
    },
    round3Questions: DEFAULT_ROUND3_QUESTIONS.map((q) => ({
      ...q,
      options: { ...q.options },
    })),
    round3: createInitialRound3State(teams),
    timer: {
      durationMs: 30000,
      baseRemainingMs: 30000,
      startedAt: null,
      status: 'idle',
      context: 'round1',
    },
    audio: {
      enabled: true,
      volume: 0.75,
      target: 'audience',
    },
    lastSoundEvent: null,
    undoStack: [],
  }
}

