import {
  CVAnalysis,
  StoredCV,
  InterviewSession,
  InterviewQuestion,
  AnswerFeedback,
  SocialOptimizationResult,
  JobMatchResult,
  CoverLetter,
  DashboardSummary,
  User,
  SectorTarget,
  ExperienceLevel,
  CountryFocus
} from '../types';

export const api = {
  // Auth
  async checkDeletedAccount(email?: string, userId?: string): Promise<boolean> {
    try {
      const params = new URLSearchParams();
      if (email) params.append('email', email.trim().toLowerCase());
      if (userId) params.append('userId', userId.trim());
      const res = await fetch(`/api/v1/auth/check-deleted?${params.toString()}`);
      if (!res.ok) return false;
      const data = await res.json();
      return Boolean(data.isDeleted);
    } catch {
      return false;
    }
  },

  async unmarkDeletedAccount(email?: string, userId?: string): Promise<void> {
    try {
      await fetch('/api/v1/auth/unmark-deleted', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, userId }),
      });
    } catch {
      // non-blocking
    }
  },

  async getCurrentUser(): Promise<User | null> {
    const token = localStorage.getItem('careercoach_auth_token');
    const res = await fetch('/api/v1/auth/me', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.user || null;
  },

  async login(payload: { email: string; password?: string }): Promise<{ token: string; user: User }> {
    const res = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Identifiants invalides');
    }
    return res.json();
  },

  async register(payload: import('../types').RegisterPayload): Promise<{ token: string; user: User }> {
    const res = await fetch('/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Échec de l'inscription");
    }
    return res.json();
  },

  async logout(): Promise<void> {
    const token = localStorage.getItem('careercoach_auth_token');
    await fetch('/api/v1/auth/logout', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).catch(() => {});
  },

  async deleteAccount(payload?: { userId?: string; email?: string }): Promise<void> {
    const token = localStorage.getItem('careercoach_auth_token');
    await fetch('/api/v1/auth/delete-account', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload || {}),
    }).catch(() => {});
  },

  async updateProfile(updates: Partial<User>): Promise<User> {
    const token = localStorage.getItem('careercoach_auth_token');
    const res = await fetch('/api/v1/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Échec de mise à jour du profil');
    const data = await res.json();
    return data.user;
  },

  // Dashboard
  async getDashboardSummary(): Promise<{ summary: DashboardSummary; cacheStats: any }> {
    const res = await fetch('/api/v1/dashboard/summary');
    if (!res.ok) throw new Error('Échec du chargement du tableau de bord');
    return res.json();
  },

  // CV
  async listCVs(): Promise<StoredCV[]> {
    const res = await fetch('/api/v1/cv/list');
    if (!res.ok) throw new Error('Échec du chargement des CVs');
    const data = await res.json();
    return data.cvs;
  },

  async analyzeCV(payload: {
    rawText: string;
    fileName?: string;
    sectorTarget?: SectorTarget;
    experienceLevel?: ExperienceLevel;
  }): Promise<{ analysis: CVAnalysis; cvId: string }> {
    const res = await fetch('/api/v1/cv/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Erreur lors de l\'analyse du CV');
    }
    return res.json();
  },

  // Interview
  async generateInterviewQuestions(payload: {
    jobTitle: string;
    sector: SectorTarget;
    experienceLevel: ExperienceLevel;
    jobOfferText?: string;
    recruiterTone?: string;
  }): Promise<{ session: InterviewSession; questions: InterviewQuestion[]; recruiterPersona?: any; cached?: boolean }> {
    const res = await fetch('/api/v1/interview/generate-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Erreur lors de la génération des questions');
    }
    return res.json();
  },

  async evaluateAnswer(payload: {
    sessionId?: string;
    questionId: string;
    questionText: string;
    questionType: string;
    userAnswer: string;
    jobTitle?: string;
    sector?: SectorTarget;
    recruiterPersona?: any;
  }): Promise<{ feedback: AnswerFeedback; cached?: boolean }> {
    const res = await fetch('/api/v1/interview/evaluate-answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Erreur lors de l\'évaluation');
    }
    return res.json();
  },

  async evaluateFollowUp(payload: {
    sessionId?: string;
    questionId: string;
    followUpQuestion: string;
    followUpAnswer: string;
  }): Promise<{ result: { comment: string; bonusPoints: number; recruiterAppreciation: string } }> {
    const res = await fetch('/api/v1/interview/evaluate-follow-up', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Erreur lors de l\'évaluation de la relance');
    }
    return res.json();
  },

  async completeInterviewSession(sessionId: string): Promise<{ session: InterviewSession; finalDecision: any }> {
    const res = await fetch('/api/v1/interview/complete-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    });
    if (!res.ok) throw new Error('Échec de clôture de la session');
    return res.json();
  },

  // Social Optimizer (LinkedIn, TikTok, Facebook)
  async optimizeSocialProfile(payload: {
    channel: 'linkedin' | 'tiktok' | 'facebook';
    currentInput: string;
    sector: SectorTarget;
    experienceLevel: ExperienceLevel;
  }): Promise<{ result: SocialOptimizationResult; cached?: boolean }> {
    const res = await fetch('/api/v1/social/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Erreur lors de l\'analyse du profil social');
    }
    return res.json();
  },

  // Match Score (CV vs Job Offer)
  async analyzeJobMatch(payload: {
    cvId?: string;
    cvText?: string;
    jobOfferText: string;
    jobTitle?: string;
    companyName?: string;
  }): Promise<{ match: JobMatchResult; cached?: boolean }> {
    const res = await fetch('/api/v1/job-match/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Erreur lors du calcul du score de correspondance');
    }
    return res.json();
  },

  // Cover Letter
  async generateCoverLetter(payload: {
    candidateName?: string;
    candidateEmail?: string;
    candidatePhone?: string;
    cvText?: string;
    jobOfferText?: string;
    jobTitle: string;
    companyName: string;
    location?: string;
    tone?: string;
    recipientName?: string;
  }): Promise<{ letter: CoverLetter; cached?: boolean }> {
    const res = await fetch('/api/v1/cover-letter/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Erreur lors de la rédaction de la lettre');
    }
    return res.json();
  },

  // Cache stats
  async getCacheStats(): Promise<{ totalEntries: number; hitCount: number; missCount: number; hitRate: number }> {
    const res = await fetch('/api/v1/cache/stats');
    if (!res.ok) throw new Error('Échec');
    const data = await res.json();
    return data.stats;
  },

  // Observability & Performance Metrics
  async getObservabilityMetrics(): Promise<{
    metrics: import('../types').ObservabilityMetrics;
    cache: any;
    pool: import('../types').PgPoolStats;
  }> {
    const res = await fetch('/api/v1/metrics/observability');
    if (!res.ok) throw new Error('Échec de récupération des métriques');
    return res.json();
  },

  async getPoolStats(): Promise<{ pool: import('../types').PgPoolStats }> {
    const res = await fetch('/api/v1/database/pool');
    if (!res.ok) throw new Error('Échec du pool DB');
    return res.json();
  },
};
