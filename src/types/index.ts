export type ExperienceLevel = 'etudiant_stage' | 'debutant' | 'junior' | 'confirme' | 'senior_manager' | 'manager_exec';

export type SectorTarget = 
  | 'banque_microfinance'
  | 'tech_telecom'
  | 'agro_industrie'
  | 'logistique_transit'
  | 'btp_immobilier'
  | 'ong_developpement'
  | 'commerce_distribution'
  | 'mines_energie'
  | 'sante_pharmacie'
  | 'audit_conseil_rh'
  | 'autre';

export type CountryFocus = 
  | 'ci' // Côte d'Ivoire
  | 'sn' // Sénégal
  | 'cm' // Cameroun
  | 'ml' // Mali
  | 'bj' // Bénin
  | 'tg' // Togo
  | 'bf' // Burkina Faso
  | 'ga' // Gabon
  | 'cd' // RDC
  | 'gn' // Guinée
  | 'ne' // Niger
  | 'mg' // Madagascar
  | 'ma' // Maroc
  | 'fr' // France / Diaspora
  | 'all'; // Panafricain / International

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  city?: string;
  sectorTarget: SectorTarget;
  experienceLevel: ExperienceLevel;
  countryFocus: CountryFocus;
  careerGoal: string;
  currentRole?: string;
  phone?: string;
  isPremium: boolean;
  createdAt: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  city?: string;
  countryFocus: CountryFocus;
  currentRole?: string;
  sectorTarget: SectorTarget;
  experienceLevel: ExperienceLevel;
  careerGoal?: string;
  phone?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface CVAnalysisSubScores {
  clarity: number;       // /20
  structure: number;     // /20
  impact: number;        // /20 (action verbs & quantified results)
  ats: number;           // /20 (keywords & standard formats)
  orthography: number;   // /20 (grammar & tone)
}

export interface LineSuggestion {
  id: string;
  section: 'accroche' | 'experience' | 'formation' | 'competences' | 'langues_interets';
  originalText: string;
  improvedText: string;
  reason: string;
  impactGain: string;
  applied?: boolean;
}

export interface SalaryJustificationItem {
  factor: string; // Ex: 'Niveau du Rendu & Score Global', 'Expertise Métier & Outils Clés', 'Impact Chiffré & Réalisations', 'Tension du Marché Régional'
  status: 'tres_favorable' | 'favorable' | 'neutre' | 'conforme' | 'a_renforcer';
  detail: string; // Justification concrète et véridique
  weight?: string;
}

export interface SalaryBenchmarkDetail {
  min: number; // Montant minimum net mensuel (ex: 650000)
  median: number; // Montant médian net mensuel (ex: 950000)
  max: number; // Montant maximum net mensuel (ex: 1400000)
  minNetFcfa?: number;
  medianNetFcfa?: number;
  maxNetFcfa?: number;
  currency: string; // Ex: 'FCFA (XOF/XAF)', 'EUR', 'USD'
  period: 'mensuel_net' | 'annuel_brut';
  formattedBracket: string; // Ex: '700 000 - 1 200 000 FCFA Net / mois'
  confidenceLevel: 'tres_elevee' | 'elevee' | 'moderee';
  marketRatingVerdict: 'haut_de_fourchette' | 'conforme_marche' | 'expert_premium' | 'debut_de_grille';
  targetRole: string; // Intitulé exact du poste évalué
  experienceSeniority: string; // Ex: 'Confirmé (3 à 5 ans d\'expérience)'
  locationContext: string; // Ex: 'Abidjan / Espace UEMOA'
  
  // Analyse de l'impact du score et du rendu final
  scoreImpactAnalysis: {
    scoreAchieved: number; // Ex: 82/100
    impactOnCompensation: string; // Ex: 'Votre score global de 82/100 et la clarté de vos réalisations vous placent dans les 15% supérieurs des postulants pour ce poste.'
    scoreMultiplierText: string; // Ex: '+20% à +35% de marge de négociation par rapport au bas de grille'
  };

  // 4 Justifications concrètes et véridiques
  concreteJustifications: SalaryJustificationItem[];

  // Avis d'expert & Attestation du jury RH
  expertAvisAndAttestation: {
    attestationTitle: string; // Ex: 'Attestation de Valeur Marché & Positionnement RH'
    verdictRH: string; // Avis et appréciation globale certifiée
    marketSourceBenchmark: string; // Ex: 'Baromètre Salarial RH 2025/2026 UEMOA-CEMAC (AfricSearch, Michael Page Africa, Deloitte & Données Réelles)'
    negotiationLever?: string; // Argument concret à valoriser en entretien pour décrocher le haut de fourchette
    negotiationAdviceKey?: string;
    warningOrPrecaution?: string; // Précision honnête sur les avantages (13e mois, mutuelle 100%, véhicule, variable)
    transparencyNotice?: string;
    certifiedDate: string; // Date de validation
  };

  // Variations selon le type d'employeur
  variationsByType: {
    multinationaleOrOng: string; // Ex: '1 100 000 - 1 500 000 FCFA'
    pmeLocaleOrEti: string; // Ex: '600 000 - 850 000 FCFA'
    startUpScaleUp: string; // Ex: '800 000 - 1 200 000 FCFA (+ primes d\'intéressement)'
  };
}

export interface AfricanMarketContextAnalysis {
  recruiterPerception: string;
  localKeywordsMatched: string[];
  suggestedLocalKeywords: string[];
  salaryBracketEstimateFcfa?: string;
  targetCompaniesExample: string[];
  salaryEvaluation?: SalaryBenchmarkDetail;
}

export interface CVAnalysis {
  id: string;
  cvId: string;
  title: string;
  overallScore: number; // 0 - 100
  subScores: CVAnalysisSubScores;
  summaryFeedback: string;
  keyStrengths: string[];
  criticalWeaknesses: string[];
  lineSuggestions: LineSuggestion[];
  marketContext: AfricanMarketContextAnalysis;
  salaryEvaluation?: SalaryBenchmarkDetail;
  correctedFullCV: {
    fullName: string;
    title: string;
    contactInfo: string;
    summary: string;
    experiences: Array<{
      role: string;
      company: string;
      location: string;
      period: string;
      achievements: string[];
    }>;
    education: Array<{
      degree: string;
      school: string;
      year: string;
      details?: string;
    }>;
    skills: {
      technical: string[];
      soft: string[];
      tools: string[];
    };
    languages: string[];
  };
  cached?: boolean;
  createdAt: string;
}

export interface StoredCV {
  id: string;
  userId: string;
  fileName: string;
  rawText: string;
  sectorTarget: SectorTarget;
  experienceLevel: ExperienceLevel;
  analysis?: CVAnalysis;
  createdAt: string;
}

export type QuestionType = 'general' | 'star_behavioral' | 'technical' | 'situational_trap' | 'salary_negotiation' | 'candidate_question';

export interface RecruiterPersona {
  name: string;
  role: string;
  company: string;
  companyType: 'multinationale' | 'fintech_scaleup' | 'banque_groupe' | 'pme_locale' | 'ong_institutionnel';
  avatarInitials: string;
  toneDescription: string;
  interviewingStyle: string;
}

export interface InterviewQuestion {
  id: string;
  type: QuestionType;
  phase: 'intro' | 'technical_depth' | 'star_behavioral' | 'trap_negotiation' | 'candidate_questions';
  categoryLabel: string;
  question: string;
  contextHint: string;
  difficulty?: 'standard' | 'exigeant' | 'expert';
  recommendedDurationSeconds?: number;
  expectedStarElements?: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  followUpProbe?: string;
}

export interface AnswerFeedback {
  starScore: number; // /100
  breakdown: {
    situation: { score: number; comment: string };
    task: { score: number; comment: string };
    action: { score: number; comment: string };
    result: { score: number; comment: string };
  };
  clarityConcisenessScore: number; // /100
  strengths: string[];
  areasForImprovement: string[];
  idealSampleAnswer: string;
  africanMarketCulturalTips: string;
  actionVerbsUsed?: string[];
  quantifiedMetricsFound?: string[];
  fillerWordsDetected?: string[];
  recruiterSpontaneousReaction?: string;
  suggestedFollowUp?: string;
  verdictGrade?: 'A+' | 'A' | 'B' | 'C' | 'D';
}

export interface QuestionAnswerPair {
  questionId: string;
  question: InterviewQuestion;
  userAnswer: string;
  feedback?: AnswerFeedback;
  followUpAnswer?: string;
  followUpFeedback?: string;
  answeredAt?: string;
  durationSeconds?: number;
}

export interface FinalHRDecision {
  verdict: 'recrutement_favorable' | 'second_tour' | 'reserves_a_lever' | 'defavorable';
  verdictTitle: string;
  overallScore: number;
  executiveSummary: string;
  keyCandidateStrengths: string[];
  criticalGapsToAddress: string[];
  salaryNegotiationStrategy: string;
  suggestedQuestionsToAskRecruiter: Array<{
    question: string;
    whyItImpresses: string;
  }>;
  recommendedActionPlan: string[];
}

export interface InterviewSession {
  id: string;
  userId: string;
  jobTitle: string;
  sector: SectorTarget;
  experienceLevel: ExperienceLevel;
  jobOfferText?: string;
  recruiterTone: 'standard' | 'exigeant_multinationale' | 'startup_dynamique' | 'secteur_public_ong';
  recruiterPersona?: RecruiterPersona;
  questions: InterviewQuestion[];
  answers: Record<string, QuestionAnswerPair>; // questionId -> pair
  overallScore?: number;
  finalDecision?: FinalHRDecision;
  completedAt?: string;
  createdAt: string;
}

export interface LinkedInOptimization {
  headlineSuggestions: Array<{
    title: string;
    formulaUsed: string;
    estimatedAtsScore: number;
  }>;
  aboutSection: {
    hook: string;
    coreStory: string;
    keyAchievements: string[];
    callToAction: string;
    fullText: string;
  };
  experienceTransformations: Array<{
    before: string;
    after: string;
    whyBetter: string;
  }>;
  topAfricanSectorKeywords: string[];
  networkingStrategy: string;
}

export interface TikTokOptimization {
  bioTemplate: {
    hookLine: string;
    credibilityProof: string;
    ctaLink: string;
  };
  contentPillars: Array<{
    title: string;
    description: string;
    targetAudience: string;
  }>;
  videoHooksAndScripts: Array<{
    hook: string;
    scriptOutline: string;
    visualAction: string;
    callToAction: string;
    recommendedHashtags: string[];
  }>;
  personalBrandingTips: string[];
}

export interface FacebookOptimization {
  profileIntro: string;
  jobHuntingPostTemplate: {
    title: string;
    body: string;
    formattingTips: string;
    bestTimeToPost: string;
  };
  recommendedGroupsToJoin: Array<{
    groupType: string;
    howToEngage: string;
  }>;
  reputationAndSecurityAdvice: string[];
}

export interface SocialOptimizationResult {
  id: string;
  userId: string;
  channel: 'linkedin' | 'tiktok' | 'facebook';
  currentInput: string;
  sector: SectorTarget;
  experienceLevel: ExperienceLevel;
  linkedin?: LinkedInOptimization;
  tiktok?: TikTokOptimization;
  facebook?: FacebookOptimization;
  createdAt: string;
}

export interface JobMatchResult {
  id: string;
  cvId: string;
  jobTitle: string;
  companyName?: string;
  overallMatchScore: number; // 0 - 100
  matchedSkills: string[];
  missingSkills: string[];
  missingKeywordsAts: string[];
  keyStrengthsForOffer: string[];
  criticalGapsToBridge: string[];
  interviewAnticipationQuestions: string[];
  questionsToAskRecruiter: string[];
  immediateActionPoints: string[];
  createdAt: string;
}

export interface CoverLetterStructuredData {
  senderInfo: {
    fullName: string;
    professionalTitle?: string;
    email: string;
    phone: string;
    location: string;
    linkedInOrPortfolio?: string;
  };
  recipientInfo: {
    recipientName: string;
    recipientTitle?: string;
    companyName: string;
    department?: string;
    addressOrCity: string;
  };
  referenceNumber?: string;
  dateAndPlace: string;
  subject: string;
  salutation: string;
  sectionHook: string; // "Vous" : Contexte de l'entreprise et défi
  sectionValue: string; // "Moi" : Réalisations concrètes & chiffres clés du CV
  sectionSynergy: string; // "Nous" : Synergie et projection d'impact commun
  sectionClosing: string; // Proposition d'entretien et disponibilité
  valediction: string; // Formule de politesse soignée
  signOffName: string;
  attachmentsNote?: string;
  postScriptum?: string;
}

export interface CoverLetter {
  id: string;
  userId: string;
  cvId?: string;
  jobTitle: string;
  companyName: string;
  location: string;
  recipientName?: string;
  sector: SectorTarget;
  tone: 'formel' | 'creatif' | 'concis' | string;
  content: string;
  structured?: CoverLetterStructuredData;
  keyHighlightsMentioned: string[];
  templateStyle?: 'executive_serif' | 'manuscript_handwritten' | 'corporate_modern' | 'minimalist_clean';
  inkColor?: 'royal_blue' | 'deep_navy' | 'charcoal_black' | 'classic_black';
  paperTexture?: 'ivory_parchment' | 'pure_white' | 'textured_linen';
  signatureType?: 'calligraphy_1' | 'calligraphy_2' | 'calligraphy_3' | 'custom_canvas';
  customSignatureDataUrl?: string;
  hasOfficialStamp?: boolean;
  createdAt: string;
}

export interface ScoreHistoryPoint {
  date: string;
  cvScore: number;
  interviewScore: number;
  matchScore: number;
  fullDate?: string;
  dayLabel?: string;
  totalTestsToday?: number;
  bestScoreToday?: number;
}

export interface DashboardSummary {
  user: User;
  stats: {
    totalCVs: number;
    latestCVScore: number;
    totalInterviews: number;
    averageInterviewScore: number;
    totalJobMatches: number;
    latestMatchScore: number;
    totalCoverLetters: number;
    aiRequestsCached: number;
    estimatedTimeSavedMinutes: number;
  };
  scoreHistory: ScoreHistoryPoint[];
  radarScores?: {
    clarity: number;
    structure: number;
    impact: number;
    ats: number;
    star: number;
    orthography: number;
  };
  recentActivities: Array<{
    id: string;
    type: 'cv_analysis' | 'interview' | 'social_opt' | 'job_match' | 'cover_letter';
    title: string;
    score?: number;
    createdAt: string;
  }>;
  proactiveSuggestions: Array<{
    id: string;
    type: 'warning' | 'tip' | 'opportunity';
    title: string;
    description: string;
    actionLabel: string;
    actionTarget: string;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
  }>;
}

export interface LatencyPercentiles {
  count: number;
  avg: number;
  min: number;
  max: number;
  p50: number;
  p90: number;
  p95: number;
  p99: number;
}

export interface ModelStats {
  calls: number;
  successes: number;
  failures: number;
  fallbacksTriggered: number;
  avgLatencyMs: number;
  estimatedCostUsd: number;
}

export interface StructuredLogEntry {
  timestamp: string;
  requestId: string;
  method: string;
  path: string;
  statusCode: number;
  latencyMs: number;
  modelUsed?: string;
  clientCountry?: string;
  networkType?: string;
  error?: string;
}

export interface PgPoolStats {
  maxConnections: number;
  activeConnections: number;
  idleConnections: number;
  queuedRequests: number;
  totalServed: number;
  avgWaitTimeMs: number;
  status: 'healthy' | 'degraded' | 'overloaded';
  mode: string;
}

export interface ObservabilityMetrics {
  timestamp: string;
  global: {
    totalRequestsRecorded: number;
    latency: LatencyPercentiles;
  };
  models: Record<string, ModelStats>;
  endpoints: Record<string, LatencyPercentiles>;
  topErrors: Array<{ error: string; count: number }>;
  recentLogs: StructuredLogEntry[];
}

export interface OfflineStorageStats {
  cvAnalysesCount: number;
  coverLettersCount: number;
  exactIndexedDBBytes: number;
  exactLocalStorageBytes: number;
  totalExactBytes: number;
  totalEstimatedBytes: number;
  quotaBytes?: number;
  isIndexedDbSupported: boolean;
  lastSyncedAt?: string;
  itemsBreakdown: {
    cvsBytes: number;
    lettersBytes: number;
    localConfigBytes: number;
  };
}

export interface NetworkStatus {
  isOnline: boolean;
  effectiveType: 'slow-2g' | '2g' | '3g' | '4g' | 'unknown';
  saveData: boolean;
  downlinkSpeedMbps?: number;
  rttMs?: number;
}

