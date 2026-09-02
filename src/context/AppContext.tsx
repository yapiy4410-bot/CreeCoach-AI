import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { StoredCV, CVAnalysis, InterviewSession, DashboardSummary, NetworkStatus } from '../types';
import { api } from '../services/api';
import { firestoreService } from '../services/firestoreService';
import { offlineStorage } from '../services/offlineStorage';
import { useAuth } from './AuthContext';

export type AppView = 'welcome' | 'dashboard' | 'cv' | 'interview' | 'social' | 'match' | 'cover-letter' | 'offline';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}

export interface TestResultPayload {
  type: 'cv' | 'interview' | 'match' | 'cover-letter' | 'social';
  score?: number;
  title: string;
  subScores?: {
    clarity?: number;
    structure?: number;
    impact?: number;
    ats?: number;
    orthography?: number;
    star?: number;
  };
  details?: any;
}

interface AppContextType {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  cvs: StoredCV[];
  activeCV: StoredCV | null;
  setActiveCV: (cv: StoredCV | null) => void;
  loadCVs: () => Promise<void>;
  dashboardSummary: DashboardSummary | null;
  loadDashboard: () => Promise<void>;
  recordTestResult: (payload: TestResultPayload) => Promise<void>;
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  isProfileModalOpen: boolean;
  setIsProfileModalOpen: (open: boolean) => void;
  isObservabilityOpen: boolean;
  setIsObservabilityOpen: (open: boolean) => void;
  isPwaModalOpen: boolean;
  setIsPwaModalOpen: (open: boolean) => void;
  cacheStats: { totalEntries: number; hitCount: number; missCount: number; hitRate: number };
  refreshCacheStats: () => Promise<void>;
  networkStatus: NetworkStatus;
  isLowDataMode: boolean;
  toggleLowDataMode: () => void;
  isPwaInstallable: boolean;
  promptPwaInstall: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [cvs, setCvs] = useState<StoredCV[]>(() => {
    try {
      const local = localStorage.getItem('careercoach_offline_cvs');
      return local ? JSON.parse(local) : [];
    } catch {
      return [];
    }
  });
  const [activeCV, setActiveCV] = useState<StoredCV | null>(null);
  const [dashboardSummary, setDashboardSummary] = useState<DashboardSummary | null>(() => {
    try {
      const local = localStorage.getItem('careercoach_offline_summary');
      return local ? JSON.parse(local) : null;
    } catch {
      return null;
    }
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('careercoach_theme') === 'dark';
  });
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(() => {
    return localStorage.getItem('careercoach_onboarded') !== 'true';
  });
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);
  const [isObservabilityOpen, setIsObservabilityOpen] = useState<boolean>(false);
  const [isPwaModalOpen, setIsPwaModalOpen] = useState<boolean>(false);

  // Network & Low Data Mode Detection
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>(() => {
    const nav = typeof navigator !== 'undefined' ? navigator : null;
    const conn = (nav as any)?.connection || (nav as any)?.mozConnection || (nav as any)?.webkitConnection;
    return {
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      effectiveType: conn?.effectiveType || '4g',
      saveData: !!conn?.saveData,
      downlinkSpeedMbps: conn?.downlink,
      rttMs: conn?.rtt,
    };
  });

  const [isLowDataMode, setIsLowDataMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('careercoach_low_data');
    if (saved !== null) return saved === 'true';
    const nav = typeof navigator !== 'undefined' ? navigator : null;
    const conn = (nav as any)?.connection || (nav as any)?.mozConnection || (nav as any)?.webkitConnection;
    return !!conn?.saveData || conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g';
  });

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isPwaInstallable, setIsPwaInstallable] = useState(true);

  const [cacheStats, setCacheStats] = useState({
    totalEntries: 6,
    hitCount: 14,
    missCount: 3,
    hitRate: 82.4,
  });

  // Track Network Changes
  useEffect(() => {
    const updateNetwork = () => {
      const nav = typeof navigator !== 'undefined' ? navigator : null;
      const conn = (nav as any)?.connection || (nav as any)?.mozConnection || (nav as any)?.webkitConnection;
      const isOnline = navigator.onLine;
      const effectiveType = conn?.effectiveType || '4g';
      const saveData = !!conn?.saveData;

      setNetworkStatus({
        isOnline,
        effectiveType,
        saveData,
        downlinkSpeedMbps: conn?.downlink,
        rttMs: conn?.rtt,
      });

      if (!isOnline) {
        addToast({
          type: 'warning',
          title: 'Mode Hors-Ligne (PWA)',
          message: 'Connexion perdue. Vos documents et analyses en cache restent consultables.',
        });
      }
    };

    window.addEventListener('online', updateNetwork);
    window.addEventListener('offline', updateNetwork);

    const conn = (navigator as any)?.connection;
    if (conn) {
      conn.addEventListener('change', updateNetwork);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsPwaInstallable(true);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    return () => {
      window.removeEventListener('online', updateNetwork);
      window.removeEventListener('offline', updateNetwork);
      if (conn) {
        conn.removeEventListener('change', updateNetwork);
      }
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const toggleLowDataMode = () => {
    setIsLowDataMode(prev => {
      const next = !prev;
      localStorage.setItem('careercoach_low_data', String(next));
      addToast({
        type: 'info',
        title: next ? 'Mode Économie 3G/4G Activé' : 'Mode Standard Rétabli',
        message: next
          ? 'Animations réduites et requêtes allégées pour préserver votre forfait data.'
          : 'Affichage complet et rendu enrichi activés.',
      });
      return next;
    });
  };

  const promptPwaInstall = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          addToast({
            type: 'success',
            title: 'Application installée',
            message: 'CareerCoach IA est maintenant accessible directement depuis votre écran d\'accueil.',
          });
        }
        setDeferredPrompt(null);
      } catch (err) {
        setIsPwaModalOpen(true);
      }
    } else {
      // If iOS, Safari, or already deferred, open guided modal
      setIsPwaModalOpen(true);
    }
  };

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      localStorage.setItem('careercoach_theme', next ? 'dark' : 'light');
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const addToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    setToasts(prev => [...prev, { ...toast, id }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const loadCVs = useCallback(async () => {
    try {
      // Check Firestore first if user is authenticated
      if (user?.id) {
        const firestoreList = await firestoreService.getUserCVs(user.id);
        if (firestoreList && firestoreList.length > 0) {
          setCvs(firestoreList);
          localStorage.setItem('careercoach_offline_cvs', JSON.stringify(firestoreList));
          // Store each CV in IndexedDB
          for (const cv of firestoreList) {
            offlineStorage.saveCVOffline(cv).catch(() => {});
          }
          if (!activeCV) {
            setActiveCV(firestoreList[0]);
          }
          return;
        }
      }

      const list = await api.listCVs();
      setCvs(list);
      localStorage.setItem('careercoach_offline_cvs', JSON.stringify(list));
      for (const cv of list) {
        offlineStorage.saveCVOffline(cv).catch(() => {});
      }
      if (list.length > 0 && !activeCV) {
        setActiveCV(list[0]);
      }
    } catch (e) {
      console.warn('[Offline Mode] Unable to refresh CVs online, loading from IndexedDB cache:', e);
      try {
        const cachedOffline = await offlineStorage.getAllCVsOffline();
        if (cachedOffline && cachedOffline.length > 0) {
          setCvs(cachedOffline);
          if (!activeCV) setActiveCV(cachedOffline[0]);
        }
      } catch (err) {
        console.error('Erreur lecture IndexedDB:', err);
      }
    }
  }, [user?.id, activeCV]);

  const loadDashboard = useCallback(async () => {
    try {
      // Check if user has saved summary in Firestore first
      if (user?.id) {
        const firestoreSummary = await firestoreService.getUserDashboardSummary(user.id);
        if (firestoreSummary) {
          firestoreSummary.user = user;
          setDashboardSummary(firestoreSummary);
          localStorage.setItem('careercoach_offline_summary', JSON.stringify(firestoreSummary));
          return;
        }
      }

      const data = await api.getDashboardSummary();
      if (user) {
        data.summary.user = user;
      }
      setDashboardSummary(data.summary);
      localStorage.setItem('careercoach_offline_summary', JSON.stringify(data.summary));
      if (data.cacheStats) setCacheStats(data.cacheStats);
    } catch (e) {
      console.warn('[Offline Mode] Unable to refresh Dashboard online, using local cache:', e);
    }
  }, [user]);

  const recordTestResult = useCallback(async (payload: TestResultPayload) => {
    const now = new Date();
    const months = ['Janv', 'Févr', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
    const todayLabel = `${now.getDate()} ${months[now.getMonth()]}`;
    const fullIsoDate = now.toISOString().split('T')[0];

    setDashboardSummary((prev) => {
      // Base stats
      const currentStats = prev?.stats || {
        totalCVs: 1,
        latestCVScore: 78,
        totalInterviews: 1,
        averageInterviewScore: 82,
        totalJobMatches: 1,
        latestMatchScore: 84,
        totalCoverLetters: 1,
        aiRequestsCached: 14,
        estimatedTimeSavedMinutes: 180,
      };

      const score = payload.score ?? (payload.type === 'cv' ? 82 : payload.type === 'interview' ? 85 : 86);

      // Compute new stats
      const newStats = { ...currentStats };
      if (payload.type === 'cv') {
        newStats.totalCVs = Math.max(1, newStats.totalCVs + 1);
        newStats.latestCVScore = score;
      } else if (payload.type === 'interview') {
        const total = newStats.totalInterviews + 1;
        newStats.totalInterviews = total;
        newStats.averageInterviewScore = Math.round(
          (newStats.averageInterviewScore * (total - 1) + score) / total
        );
      } else if (payload.type === 'match') {
        newStats.totalJobMatches = Math.max(1, newStats.totalJobMatches + 1);
        newStats.latestMatchScore = score;
      } else if (payload.type === 'cover-letter') {
        newStats.totalCoverLetters = Math.max(1, newStats.totalCoverLetters + 1);
      }
      newStats.estimatedTimeSavedMinutes += 30;
      newStats.aiRequestsCached += 1;

      // Compute new scoreHistory with day-to-day timeline
      const prevHistory = prev?.scoreHistory && prev.scoreHistory.length > 0
        ? [...prev.scoreHistory]
        : [
            { date: '25 Août', cvScore: 65, interviewScore: 68, matchScore: 62, dayLabel: 'Jour 1' },
            { date: '26 Août', cvScore: 70, interviewScore: 72, matchScore: 70, dayLabel: 'Jour 2' },
            { date: '27 Août', cvScore: 74, interviewScore: 76, matchScore: 75, dayLabel: 'Jour 3' },
            { date: '28 Août', cvScore: 78, interviewScore: 80, matchScore: 80, dayLabel: 'Jour 4' },
          ];

      const lastPoint = prevHistory[prevHistory.length - 1] || { cvScore: 78, interviewScore: 82, matchScore: 84 };

      // Look for today's entry
      const existingTodayIndex = prevHistory.findIndex(
        (p) => p.date === todayLabel || p.fullDate === fullIsoDate
      );

      const newHistory = [...prevHistory];
      if (existingTodayIndex >= 0) {
        const existing = newHistory[existingTodayIndex];
        newHistory[existingTodayIndex] = {
          ...existing,
          cvScore: payload.type === 'cv' ? score : existing.cvScore,
          interviewScore: payload.type === 'interview' ? score : existing.interviewScore,
          matchScore: payload.type === 'match' ? score : existing.matchScore,
          totalTestsToday: (existing.totalTestsToday || 0) + 1,
          bestScoreToday: Math.max(existing.bestScoreToday || 0, score),
        };
      } else {
        newHistory.push({
          date: todayLabel,
          fullDate: fullIsoDate,
          dayLabel: `Jour ${newHistory.length + 1}`,
          cvScore: payload.type === 'cv' ? score : lastPoint.cvScore,
          interviewScore: payload.type === 'interview' ? score : lastPoint.interviewScore,
          matchScore: payload.type === 'match' ? score : lastPoint.matchScore,
          totalTestsToday: 1,
          bestScoreToday: score,
        });
      }

      // Compute radar scores
      const prevRadar = prev?.radarScores || {
        clarity: 80,
        structure: 85,
        impact: 68,
        ats: 84,
        star: 82,
        orthography: 92,
      };

      const newRadar = { ...prevRadar };
      if (payload.subScores) {
        if (payload.subScores.clarity) newRadar.clarity = Math.min(100, Math.round(payload.subScores.clarity * 5));
        if (payload.subScores.structure) newRadar.structure = Math.min(100, Math.round(payload.subScores.structure * 5));
        if (payload.subScores.impact) newRadar.impact = Math.min(100, Math.round(payload.subScores.impact * 5));
        if (payload.subScores.ats) newRadar.ats = Math.min(100, Math.round(payload.subScores.ats * 5));
        if (payload.subScores.orthography) newRadar.orthography = Math.min(100, Math.round(payload.subScores.orthography * 5));
        if (payload.subScores.star) newRadar.star = payload.subScores.star;
      } else if (payload.type === 'interview') {
        newRadar.star = score;
      } else if (payload.type === 'cv') {
        newRadar.impact = Math.min(100, Math.round(score * 0.95));
        newRadar.ats = Math.min(100, score);
      }

      // Recent activities
      const newActivity = {
        id: `act_${Date.now()}`,
        type: (payload.type === 'cv'
          ? 'cv_analysis'
          : payload.type === 'interview'
          ? 'interview'
          : payload.type === 'match'
          ? 'job_match'
          : payload.type === 'cover-letter'
          ? 'cover_letter'
          : 'social_opt') as any,
        title: payload.title,
        score,
        createdAt: now.toISOString(),
      };

      const prevActivities = prev?.recentActivities || [];
      const newActivities = [newActivity, ...prevActivities.filter(a => a.id !== newActivity.id)].slice(0, 10);

      const updatedSummary: DashboardSummary = {
        user: user || prev?.user || {
          id: 'usr_current',
          name: 'Professionnel',
          email: '',
          city: '',
          sectorTarget: 'tech_telecom',
          experienceLevel: 'junior',
          countryFocus: 'ci',
          careerGoal: 'Réussir mes recrutements',
          currentRole: 'Candidat',
          isPremium: true,
          createdAt: now.toISOString(),
        },
        stats: newStats,
        scoreHistory: newHistory,
        radarScores: newRadar,
        recentActivities: newActivities,
        proactiveSuggestions: prev?.proactiveSuggestions || [],
        notifications: prev?.notifications || [],
      };

      // Persist to localStorage & Firestore
      try {
        localStorage.setItem('careercoach_offline_summary', JSON.stringify(updatedSummary));
        if (user?.id) {
          firestoreService.saveDashboardSummary(user.id, updatedSummary).catch(() => {});
        }
      } catch (err) {
        console.warn('Erreur sauvegarde dashboard:', err);
      }

      return updatedSummary;
    });

    addToast({
      type: 'success',
      title: 'Tableau de bord actualisé',
      message: `Votre score (${payload.score || 80}/100) est enregistré et visible immédiatement sur votre tableau de bord !`,
    });
  }, [user, addToast]);

  const refreshCacheStats = async () => {
    try {
      const stats = await api.getCacheStats();
      if (stats) setCacheStats(stats);
    } catch (e) {
      // quiet fallback
    }
  };

  useEffect(() => {
    if (user) {
      loadCVs();
      loadDashboard();
    }
  }, [user, loadCVs, loadDashboard]);

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        cvs,
        activeCV,
        setActiveCV,
        loadCVs,
        dashboardSummary,
        loadDashboard,
        recordTestResult,
        toasts,
        addToast,
        removeToast,
        isDarkMode,
        toggleDarkMode,
        isOnboardingOpen,
        setIsOnboardingOpen,
        isProfileModalOpen,
        setIsProfileModalOpen,
        isObservabilityOpen,
        setIsObservabilityOpen,
        isPwaModalOpen,
        setIsPwaModalOpen,
        cacheStats,
        refreshCacheStats,
        networkStatus,
        isLowDataMode,
        toggleLowDataMode,
        isPwaInstallable,
        promptPwaInstall,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
