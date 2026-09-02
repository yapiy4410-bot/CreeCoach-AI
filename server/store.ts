import {
  User,
  StoredCV,
  InterviewSession,
  JobMatchResult,
  CoverLetter,
  SocialOptimizationResult,
  DashboardSummary,
} from '../src/types';

// In-memory data store with dynamic multi-user support and permanent deletion enforcement
class DataStore {
  public users: Map<string, { user: User; password?: string }> = new Map();
  public deletedAccounts: Map<string, { email: string; userId?: string; deletedAt: string; reason: string }> = new Map();
  public currentUser: User | null = null;

  public cvs: StoredCV[] = [];
  public interviewSessions: InterviewSession[] = [];
  public jobMatches: JobMatchResult[] = [];
  public coverLetters: CoverLetter[] = [];
  public socialOptimizations: SocialOptimizationResult[] = [];

  constructor() {
    // Initialisé vide pour exiger une authentification sécurisée
  }

  public isDeleted(email?: string, userId?: string): boolean {
    if (email && this.deletedAccounts.has(email.toLowerCase().trim())) {
      return true;
    }
    if (userId) {
      for (const val of this.deletedAccounts.values()) {
        if (val.userId === userId) return true;
      }
    }
    return false;
  }

  public markDeleted(email?: string, userId?: string, reason = 'user_requested_account_deletion'): void {
    const deletedAt = new Date().toISOString();
    if (email) {
      this.deletedAccounts.set(email.toLowerCase().trim(), {
        email: email.toLowerCase().trim(),
        userId,
        deletedAt,
        reason,
      });
    }
    if (userId && !email) {
      this.deletedAccounts.set(`uid_${userId}`, {
        email: '',
        userId,
        deletedAt,
        reason,
      });
    }
  }

  public unmarkDeleted(email?: string, userId?: string): void {
    if (email) {
      this.deletedAccounts.delete(email.toLowerCase().trim());
    }
    if (userId) {
      this.deletedAccounts.delete(`uid_${userId}`);
      for (const [key, val] of this.deletedAccounts.entries()) {
        if (val.userId === userId) {
          this.deletedAccounts.delete(key);
        }
      }
    }
  }

  public register(userData: Partial<User> & { password?: string }): User {
    const emailNorm = (userData.email || '').toLowerCase().trim();
    // When creating a brand new account, remove previous deletion tombstone for this email
    if (emailNorm) {
      this.unmarkDeleted(emailNorm);
    }

    const id = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newUser: User = {
      id,
      name: userData.name || 'Professionnel',
      email: userData.email || '',
      city: userData.city || '',
      sectorTarget: userData.sectorTarget || 'tech_telecom',
      experienceLevel: userData.experienceLevel || 'junior',
      countryFocus: userData.countryFocus || 'sn',
      careerGoal: userData.careerGoal || 'Développer mon impact professionnel et réussir mes recrutements',
      currentRole: userData.currentRole || 'Candidat',
      phone: userData.phone || '',
      isPremium: true,
      createdAt: new Date().toISOString(),
    };

    this.users.set(newUser.email.toLowerCase(), { user: newUser, password: userData.password });
    this.currentUser = newUser;
    return newUser;
  }

  public purgeUserData(userId?: string, email?: string): void {
    if (email) {
      this.markDeleted(email, userId);
      this.users.delete(email.toLowerCase().trim());
    }
    if (userId) {
      for (const [key, val] of this.users.entries()) {
        if (val.user?.id === userId) {
          this.markDeleted(val.user.email, userId);
          this.users.delete(key);
        }
      }
    }
    if (this.currentUser && (this.currentUser.id === userId || (email && this.currentUser.email.toLowerCase() === email.toLowerCase()))) {
      this.currentUser = null;
    }
    // Purge user's associated items
    this.cvs = this.cvs.filter(c => c.userId !== userId);
    this.interviewSessions = this.interviewSessions.filter(s => s.userId !== userId);
    this.jobMatches = this.jobMatches.filter(m => (m as any).userId !== userId);
    this.coverLetters = this.coverLetters.filter(l => (l as any).userId !== userId);
    this.socialOptimizations = this.socialOptimizations.filter(s => (s as any).userId !== userId);
  }

  public findByEmail(email: string): { user: User; password?: string } | undefined {
    return this.users.get(email.toLowerCase());
  }

  public getDashboardSummary(): DashboardSummary {
    const latestCV = this.cvs[0];
    const latestCVScore = latestCV?.analysis?.overallScore || (this.currentUser ? 78 : 0);
    const latestMatch = this.jobMatches[0];
    const latestMatchScore = latestMatch?.overallMatchScore || (this.currentUser ? 84 : 0);
    const avgInterview = this.interviewSessions.length > 0
      ? Math.round(this.interviewSessions.reduce((acc, s) => acc + (s.overallScore || 0), 0) / this.interviewSessions.length)
      : (this.currentUser ? 82 : 0);

    const defaultUser: User = {
      id: 'usr_current',
      name: 'Professionnel',
      email: '',
      city: '',
      sectorTarget: 'tech_telecom',
      experienceLevel: 'junior',
      countryFocus: 'ci',
      careerGoal: 'Développer mon impact professionnel et réussir mes recrutements',
      currentRole: 'Candidat',
      isPremium: true,
      createdAt: new Date().toISOString(),
    };

    return {
      user: this.currentUser || defaultUser,
      stats: {
        totalCVs: this.cvs.length || (this.currentUser ? 1 : 0),
        latestCVScore,
        totalInterviews: this.interviewSessions.length || (this.currentUser ? 1 : 0),
        averageInterviewScore: avgInterview,
        totalJobMatches: this.jobMatches.length || (this.currentUser ? 1 : 0),
        latestMatchScore,
        totalCoverLetters: this.coverLetters.length || (this.currentUser ? 1 : 0),
        aiRequestsCached: 14,
        estimatedTimeSavedMinutes: 180,
      },
      scoreHistory: [
        { date: '10 Août', cvScore: 62, interviewScore: 65, matchScore: 60 },
        { date: '15 Août', cvScore: 68, interviewScore: 72, matchScore: 68 },
        { date: '19 Août', cvScore: 74, interviewScore: 78, matchScore: 76 },
        { date: '24 Août', cvScore: latestCVScore || 78, interviewScore: avgInterview || 82, matchScore: latestMatchScore || 84 },
      ],
      recentActivities: [
        {
          id: 'act_01',
          type: 'job_match',
          title: "Calcul du Match Score pour opportunités ciblées",
          score: 84,
          createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        },
        {
          id: 'act_02',
          type: 'interview',
          title: "Session d'entraînement STAR personnalisée",
          score: 82,
          createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
        },
        {
          id: 'act_03',
          type: 'cv_analysis',
          title: "Analyse approfondie du CV (Format ATS & Impact)",
          score: 78,
          createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
        },
      ],
      proactiveSuggestions: [
        {
          id: 'sug_01',
          type: 'opportunity',
          title: "Opportunités à forte demande sur votre marché",
          description: "Les entreprises recherchent activement des compétences techniques et managériales certifiées.",
          actionLabel: "Optimiser LinkedIn",
          actionTarget: "social",
        },
        {
          id: 'sug_02',
          type: 'tip',
          title: "Améliorer votre score d'impact CV (+10 pts)",
          description: "Quantifiez vos réalisations avec des métriques de performance et indicateurs chiffrés.",
          actionLabel: "Voir les suggestions",
          actionTarget: "cv",
        },
        {
          id: 'sug_03',
          type: 'warning',
          title: "Simulation d'entretien recommandée",
          description: "Entraînez-vous sur les questions pièges et la méthode STAR pour sécuriser votre prochain entretien.",
          actionLabel: "Lancer une session",
          actionTarget: "interview",
        },
      ],
      notifications: [
        {
          id: 'notif_01',
          title: 'Score CV mis à jour',
          message: "Votre score a progressé suite à l'application des recommandations ATS et verbes d'action.",
          isRead: false,
          createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
        },
        {
          id: 'notif_02',
          title: 'Nouveau conseil pour votre profil professionnel',
          message: "Ajoutez 3 mots-clés sectoriels pour augmenter votre visibilité auprès des recruteurs.",
          isRead: true,
          createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
        },
      ],
    };
  }
}

export const store = new DataStore();
