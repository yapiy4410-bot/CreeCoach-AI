import React, { useState } from 'react';
import { useApp, AppView } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  TrendingUp,
  FileText,
  Mic,
  Target,
  FileSignature,
  Sparkles,
  ArrowUpRight,
  Clock,
  Award,
  Zap,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Briefcase,
  ChevronRight,
  Database,
  HardDrive,
  Share2,
  Compass,
  Smile,
  ShieldCheck,
  Flame,
  Star,
  Activity,
  BarChart3,
  SlidersHorizontal,
  BookmarkCheck,
  SendHorizontal,
  Calendar,
  Layers,
  Check,
  RefreshCw,
  PlusCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend
} from 'recharts';

export const DashboardView: React.FC = () => {
  const { user } = useAuth();
  const { dashboardSummary, setCurrentView, cvs, cacheStats, networkStatus, recordTestResult } = useApp();

  const [activeMetricFilter, setActiveMetricFilter] = useState<'all' | 'cv' | 'interview' | 'match'>('all');
  const [timeViewMode, setTimeViewMode] = useState<'daily' | 'weekly'>('daily');
  const [selectedDimension, setSelectedDimension] = useState<string>('Impact Chiffré');

  const stats = dashboardSummary?.stats || {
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

  const rawScoreHistory = dashboardSummary?.scoreHistory || [
    { date: '25 Août', cvScore: 65, interviewScore: 68, matchScore: 62, dayLabel: 'Jour 1', totalTestsToday: 1, bestScoreToday: 68 },
    { date: '26 Août', cvScore: 70, interviewScore: 72, matchScore: 70, dayLabel: 'Jour 2', totalTestsToday: 2, bestScoreToday: 72 },
    { date: '27 Août', cvScore: 74, interviewScore: 76, matchScore: 75, dayLabel: 'Jour 3', totalTestsToday: 1, bestScoreToday: 76 },
    { date: '28 Août', cvScore: 78, interviewScore: 80, matchScore: 80, dayLabel: 'Jour 4', totalTestsToday: 3, bestScoreToday: 80 },
    { date: '29 Août', cvScore: 85, interviewScore: 86, matchScore: 88, dayLabel: 'Jour 5', totalTestsToday: 2, bestScoreToday: 88 },
  ];

  const radarScores = dashboardSummary?.radarScores || {
    clarity: 80,
    structure: 85,
    impact: 68,
    ats: 84,
    star: 82,
    orthography: 92,
  };

  const radarData = [
    { subject: 'Clarté', score: radarScores.clarity, benchmark: 65, tip: 'Structure aérée, rubriques immédiatement lisibles en moins de 6 secondes par le recruteur.' },
    { subject: 'Structure', score: radarScores.structure, benchmark: 70, tip: 'Ordre antéchronologique et typographie professionnelle respectés sans rupture.' },
    { subject: 'Impact Chiffré', score: radarScores.impact, benchmark: 50, tip: 'Ajoutez des métriques précises (% de croissance, budget géré, taille d’équipe ou ROI).' },
    { subject: 'Compatibilité ATS', score: radarScores.ats, benchmark: 60, tip: 'Mots-clés sectoriels bien calibrés pour franchir les filtres automatiques des logiciels RH.' },
    { subject: 'Méthode STAR', score: radarScores.star, benchmark: 55, tip: 'Réponses orales équilibrées : Situation, Tâche, Action concrète et Résultat quantifiable.' },
    { subject: 'Orthographe & Ton', score: radarScores.orthography, benchmark: 75, tip: 'Vocabulaire professionnel soigné et niveau de langue irréprochable.' },
  ];

  const currentDimensionObj = radarData.find(d => d.subject === selectedDimension) || radarData[2];

  // Global Employability Calculation
  const globalReadiness = Math.round(
    (stats.latestCVScore * 0.4) + (stats.averageInterviewScore * 0.35) + (stats.latestMatchScore * 0.25)
  );

  // Compute daily evolution delta
  const firstPoint = rawScoreHistory[0];
  const lastPoint = rawScoreHistory[rawScoreHistory.length - 1];
  const initialAvg = Math.round((firstPoint.cvScore + firstPoint.interviewScore + firstPoint.matchScore) / 3);
  const currentAvg = Math.round((lastPoint.cvScore + lastPoint.interviewScore + lastPoint.matchScore) / 3);
  const totalProgressionGain = Math.max(0, currentAvg - initialAvg);

  const getCountryName = () => {
    switch (user?.countryFocus) {
      case 'sn': return 'Sénégal';
      case 'cm': return 'Cameroun';
      case 'ci': return "Côte d'Ivoire";
      case 'cd': return 'RDC';
      case 'bj': return 'Bénin';
      case 'tg': return 'Togo';
      case 'ml': return 'Mali';
      case 'ga': return 'Gabon';
      case 'fr': return 'France / Diaspora';
      default: return 'Afrique & International';
    }
  };

  const recentActivities = dashboardSummary?.recentActivities || [
    {
      id: 'act_1',
      type: 'cv_analysis',
      title: 'Audit & Analyse CV ATS',
      score: stats.latestCVScore,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'act_2',
      type: 'interview',
      title: 'Simulation Entretien STAR - Questions Comportementales',
      score: stats.averageInterviewScore,
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    {
      id: 'act_3',
      type: 'job_match',
      title: 'Correspondance Offre Julaya Africa',
      score: stats.latestMatchScore,
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    },
  ];

  return (
    <div className="space-y-8 pb-16 text-slate-800 dark:text-slate-100">
      {/* 🌟 Luminous Hero Welcome Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-linear-to-br from-white via-indigo-50/50 to-sky-50/60 dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-900 border border-indigo-200/80 dark:border-indigo-800/50 shadow-xl shadow-indigo-500/10 overflow-hidden transition-all duration-300">
        {/* Glowing Luminous Halo Effect around border */}
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-linear-to-br from-indigo-400/25 via-sky-300/25 to-purple-300/20 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-linear-to-tr from-sky-400/20 via-indigo-300/20 to-transparent rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3.5 max-w-2xl">
            {/* Illuminated Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-white/90 dark:bg-slate-800/90 text-indigo-700 dark:text-indigo-300 border border-indigo-200/90 dark:border-indigo-700/60 shadow-xs backdrop-blur-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ring-4 ring-emerald-400/20" />
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Coach IA de Carrière • Marché {getCountryName()} {user?.city ? `(${user.city})` : ''}</span>
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
                Bonjour, <span className="bg-linear-to-r from-indigo-600 via-indigo-700 to-violet-600 bg-clip-text text-transparent">{user?.name ? user.name.split(' ')[0] : 'Professionnel'}</span> 👋
              </h1>
              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
                {user?.currentRole ? `Objectif professionnel : ${user.currentRole}. ` : ''}
                Consultez l'évolution de vos compétences au quotidien et accédez directement aux outils d'optimisation IA.
              </p>
            </div>

            {/* Quick Action Navigation Pills */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1.5">
              <button
                onClick={() => setCurrentView('cv')}
                className="px-4 py-2.5 rounded-xl bg-linear-to-r from-indigo-600 via-indigo-700 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold shadow-md shadow-indigo-500/25 transition-all duration-200 transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                <span>Auditer mon CV</span>
              </button>

              <button
                onClick={() => setCurrentView('interview')}
                className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold border border-slate-300 dark:border-slate-700 shadow-xs transition-all duration-200 transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                <Mic className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Simulateur Oral STAR</span>
              </button>

              <button
                onClick={() => setCurrentView('match')}
                className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold border border-slate-300 dark:border-slate-700 shadow-xs transition-all duration-200 transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Match Offre</span>
              </button>

              <button
                onClick={() => setCurrentView('cover-letter')}
                className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold border border-slate-300 dark:border-slate-700 shadow-xs transition-all duration-200 transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                <FileSignature className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Lettre Manuscrite</span>
              </button>
            </div>
          </div>

          {/* Right: Global Readiness Ring Gauge */}
          <div className="lg:w-64 shrink-0 p-5 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-indigo-100 dark:border-indigo-900/50 shadow-md shadow-indigo-500/5 flex flex-col items-center justify-center text-center space-y-2.5 relative overflow-hidden">
            <div className="absolute inset-0 bg-radial from-indigo-500/10 via-transparent to-transparent pointer-events-none" />
            
            <div className="relative flex items-center justify-center">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  stroke="currentColor"
                  strokeWidth="7"
                  className="text-slate-100 dark:text-slate-800"
                  fill="transparent"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  stroke="url(#readinessGradient)"
                  strokeWidth="7"
                  strokeDasharray={2 * Math.PI * 38}
                  strokeDashoffset={2 * Math.PI * 38 * (1 - globalReadiness / 100)}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                  fill="transparent"
                />
                <defs>
                  <linearGradient id="readinessGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">{globalReadiness}%</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Score Global</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                <span>Indice Recrutabilité</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                CV ({stats.latestCVScore}) + STAR ({stats.averageInterviewScore}) + Match ({stats.latestMatchScore}%)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 📊 4 Luminous Glass KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Score CV */}
        <div
          onClick={() => setCurrentView('cv')}
          className="group cursor-pointer p-5 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-indigo-100/90 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 shadow-sm hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden flex flex-col justify-between space-y-3"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl group-hover:bg-indigo-500/10 transition" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Score Audit CV</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-xs group-hover:scale-110 transition">
              <FileText className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight">
                {stats.latestCVScore}
              </span>
              <span className="text-sm font-semibold text-slate-400">/100</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Optimisé ATS & Compétences</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 font-medium">
            <span>Voir le diagnostic complet</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>

        {/* Score Entretien Oral */}
        <div
          onClick={() => setCurrentView('interview')}
          className="group cursor-pointer p-5 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-violet-100/90 dark:border-slate-800 hover:border-violet-400 dark:hover:border-violet-500 shadow-sm hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden flex flex-col justify-between space-y-3"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 rounded-full blur-xl group-hover:bg-violet-500/10 transition" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Entretien Oral STAR</span>
            <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-950/80 text-violet-600 dark:text-violet-400 flex items-center justify-center shadow-xs group-hover:scale-110 transition">
              <Mic className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight">
                {stats.averageInterviewScore}
              </span>
              <span className="text-sm font-semibold text-slate-400">/100</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-violet-600 dark:text-violet-400">
              <Award className="w-3.5 h-3.5" />
              <span>{stats.totalInterviews} sessions évaluées</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 group-hover:text-violet-600 dark:group-hover:text-violet-400 font-medium">
            <span>S'entraîner à l'oral</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>

        {/* Match Offres */}
        <div
          onClick={() => setCurrentView('match')}
          className="group cursor-pointer p-5 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-emerald-100/90 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 shadow-sm hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden flex flex-col justify-between space-y-3"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Adéquation Offre Cible</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs group-hover:scale-110 transition">
              <Target className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight">
                {stats.latestMatchScore}
              </span>
              <span className="text-sm font-semibold text-slate-400">%</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{stats.totalJobMatches} offres analysées</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 font-medium">
            <span>Comparer une nouvelle offre</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>

        {/* Progression & Régularité */}
        <div
          className="p-5 rounded-2xl bg-linear-to-br from-white to-indigo-50/60 dark:from-slate-900/90 dark:to-indigo-950/30 border border-indigo-200/90 dark:border-indigo-800 shadow-sm relative overflow-hidden flex flex-col justify-between space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Gain Quotidien RH</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-xs">
              <Flame className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 font-mono tracking-tight">
                +{totalProgressionGain}
              </span>
              <span className="text-sm font-bold text-slate-500">pts</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-indigo-500" />
              <span>Suivi actif sur {rawScoreHistory.length} jours</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3" /> Synchronisé en direct
            </span>
          </div>
        </div>
      </div>

      {/* 📈 Charts Section: Luminous Area Progression & Interactive Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Progression Curve */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 shadow-md shadow-indigo-500/5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Évolution de vos Performances RH au Quotidien
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Suivi jour par jour des notes d'audit CV, des oraux STAR et de vos correspondances d'offres
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-medium">
              <button
                onClick={() => setActiveMetricFilter('all')}
                className={`px-2.5 py-1 rounded-lg transition ${activeMetricFilter === 'all' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white font-bold shadow-xs' : 'text-slate-600 dark:text-slate-400'}`}
              >
                Tous
              </button>
              <button
                onClick={() => setActiveMetricFilter('cv')}
                className={`px-2.5 py-1 rounded-lg transition ${activeMetricFilter === 'cv' ? 'bg-indigo-600 text-white font-bold shadow-xs' : 'text-slate-600 dark:text-slate-400'}`}
              >
                CV
              </button>
              <button
                onClick={() => setActiveMetricFilter('interview')}
                className={`px-2.5 py-1 rounded-lg transition ${activeMetricFilter === 'interview' ? 'bg-violet-600 text-white font-bold shadow-xs' : 'text-slate-600 dark:text-slate-400'}`}
              >
                Oral STAR
              </button>
              <button
                onClick={() => setActiveMetricFilter('match')}
                className={`px-2.5 py-1 rounded-lg transition ${activeMetricFilter === 'match' ? 'bg-emerald-600 text-white font-bold shadow-xs' : 'text-slate-600 dark:text-slate-400'}`}
              >
                Match
              </button>
            </div>
          </div>

          {/* Metric Legend & Highlights */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
            <div className="flex items-center gap-4">
              {(activeMetricFilter === 'all' || activeMetricFilter === 'cv') && (
                <span className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" /> Score CV (Actuel: {stats.latestCVScore})
                </span>
              )}
              {(activeMetricFilter === 'all' || activeMetricFilter === 'interview') && (
                <span className="flex items-center gap-1.5 text-violet-600 dark:text-violet-400 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-600" /> Entretien STAR (Actuel: {stats.averageInterviewScore})
                </span>
              )}
              {(activeMetricFilter === 'all' || activeMetricFilter === 'match') && (
                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Match Offre (Actuel: {stats.latestMatchScore}%)
                </span>
              )}
            </div>

            <div className="text-[11px] text-slate-500 font-medium">
              Dernière mise à jour : Aujourd'hui en direct
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rawScoreHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="luminousCV" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="luminousInt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="luminousMatch" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.15)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
                <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.96)',
                    borderColor: '#cbd5e1',
                    borderRadius: '16px',
                    boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.15)',
                    color: '#0f172a',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                />
                {(activeMetricFilter === 'all' || activeMetricFilter === 'cv') && (
                  <Area type="monotone" dataKey="cvScore" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#luminousCV)" name="Score CV" />
                )}
                {(activeMetricFilter === 'all' || activeMetricFilter === 'interview') && (
                  <Area type="monotone" dataKey="interviewScore" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#luminousInt)" name="Entretien STAR" />
                )}
                {(activeMetricFilter === 'all' || activeMetricFilter === 'match') && (
                  <Area type="monotone" dataKey="matchScore" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#luminousMatch)" name="Match Offre" />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar Studio */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 shadow-md shadow-indigo-500/5 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Radar des 6 Piliers du Recruteur
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Votre positionnement en temps réel par rapport au standard du marché
            </p>
          </div>

          <div className="h-56 w-full my-1">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(148, 163, 184, 0.2)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} />
                <Radar name="Votre Score" dataKey="score" stroke="#4f46e5" fill="#6366f1" fillOpacity={0.35} />
                <Radar name="Moyenne Retenus" dataKey="benchmark" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.12} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Interactive Dimension Selector */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {radarData.map((dim) => (
                <button
                  key={dim.subject}
                  onClick={() => setSelectedDimension(dim.subject)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${selectedDimension === dim.subject ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'}`}
                >
                  {dim.subject} ({dim.score})
                </button>
              ))}
            </div>

            <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  Conseil pour {currentDimensionObj.subject} ({currentDimensionObj.score}/100) :
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {currentDimensionObj.tip}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 🚀 Live Results & Activity Feed + Quick Access Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 Cols: Live Test Results Stream & Proactive Coach Recommendations */}
        <div className="lg:col-span-8 space-y-6">
          {/* Real-Time Test Results & History Section */}
          <div className="p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 shadow-md shadow-indigo-500/5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Résultats de Tests & Activités Récentes
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Chaque test terminé met à jour automatiquement ce journal en temps réel
                  </p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                En Direct
              </span>
            </div>

            <div className="space-y-3">
              {recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-linear-to-r from-slate-50/90 via-white to-indigo-50/20 dark:from-slate-800/40 dark:to-slate-800/20 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      act.type === 'cv_analysis'
                        ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400'
                        : act.type === 'interview'
                        ? 'bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400'
                        : act.type === 'job_match'
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400'
                        : 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400'
                    }`}>
                      {act.type === 'cv_analysis' ? <FileText className="w-5 h-5" /> : act.type === 'interview' ? <Mic className="w-5 h-5" /> : act.type === 'job_match' ? <Target className="w-5 h-5" /> : <FileSignature className="w-5 h-5" />}
                    </div>

                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                        {act.title}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(act.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                        <span>•</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Test validé</span>
                      </div>
                    </div>
                  </div>

                  {act.score !== undefined && (
                    <div className="flex items-center gap-3 self-end sm:self-auto">
                      <div className="text-right">
                        <span className="text-lg font-extrabold text-slate-900 dark:text-white font-mono">
                          {act.score}
                        </span>
                        <span className="text-xs text-slate-400 font-semibold">{act.type === 'job_match' ? '%' : '/100'}</span>
                      </div>
                      <button
                        onClick={() => {
                          if (act.type === 'cv_analysis') setCurrentView('cv');
                          else if (act.type === 'interview') setCurrentView('interview');
                          else if (act.type === 'job_match') setCurrentView('match');
                          else setCurrentView('cover-letter');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-xs font-bold text-indigo-600 dark:text-indigo-300 border border-slate-200 dark:border-slate-700 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 transition shadow-xs flex items-center gap-1"
                      >
                        <span>Ouvrir</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Proactive Recommendations */}
          <div className="p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 shadow-md shadow-indigo-500/5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Recommandations Proactives du Coach
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                IA Personnalisée
              </span>
            </div>

            <div className="space-y-3">
              {dashboardSummary?.proactiveSuggestions.map((sug) => (
                <div
                  key={sug.id}
                  className="p-4 rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-linear-to-r from-slate-50/80 via-white to-indigo-50/20 dark:from-slate-800/40 dark:to-slate-800/20 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {sug.type === 'opportunity' ? (
                        <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50 ring-4 ring-emerald-100 dark:ring-emerald-950" />
                      ) : sug.type === 'warning' ? (
                        <div className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50 ring-4 ring-amber-100 dark:ring-amber-950" />
                      ) : (
                        <div className="w-3 h-3 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50 ring-4 ring-indigo-100 dark:ring-indigo-950" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                        {sug.title}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {sug.description}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setCurrentView(sug.actionTarget as any)}
                    className="shrink-0 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 text-indigo-700 dark:text-indigo-300 text-xs font-bold border border-indigo-200 dark:border-indigo-800 shadow-xs transition flex items-center gap-1.5 self-end sm:self-auto"
                  >
                    <span>{sug.actionLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Career Proverb & Mindset Banner */}
          <div className="p-5 rounded-3xl bg-linear-to-r from-amber-500/10 via-indigo-500/10 to-purple-500/10 border border-amber-200/60 dark:border-amber-900/40 flex items-start gap-4 shadow-xs">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/30">
              <Flame className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider">
                Conseil Stratégique du Jour
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                « En entretien, ne décrivez pas seulement ce que vous avez fait : expliquez comment votre décision a fait gagner du temps ou de l'argent à votre entreprise. Le recruteur cherche un créateur de valeur mesurable. »
              </p>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Luminous All-in-One Quick Tool Hub */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 shadow-md shadow-indigo-500/5 space-y-4">
            <div className="pb-2 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Accès Rapide aux Studios IA
              </h2>
              <p className="text-[11px] text-slate-400">Navigation directe</p>
            </div>

            <div className="space-y-2.5">
              {/* CV Audit */}
              <button
                onClick={() => setCurrentView('cv')}
                className="w-full text-left p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40 border border-slate-200/60 dark:border-slate-800 hover:border-indigo-300 transition-all duration-200 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      Audit & Correction CV
                    </div>
                    <div className="text-[10px] text-slate-400">Score ATS & Reformulation IA</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition transform group-hover:translate-x-0.5" />
              </button>

              {/* Interview STAR */}
              <button
                onClick={() => setCurrentView('interview')}
                className="w-full text-left p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 hover:bg-violet-50/70 dark:hover:bg-violet-950/40 border border-slate-200/60 dark:border-slate-800 hover:border-violet-300 transition-all duration-200 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 flex items-center justify-center font-bold">
                    <Mic className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400">
                      Simulateur d'Entretien Oral
                    </div>
                    <div className="text-[10px] text-slate-400">Feedback Jury IA & Méthode STAR</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-violet-600 transition transform group-hover:translate-x-0.5" />
              </button>

              {/* Match Score */}
              <button
                onClick={() => setCurrentView('match')}
                className="w-full text-left p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40 border border-slate-200/60 dark:border-slate-800 hover:border-emerald-300 transition-all duration-200 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold">
                    <Target className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                      Score de Correspondance Offre
                    </div>
                    <div className="text-[10px] text-slate-400">Matching CV vs Annonce recruteur</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition transform group-hover:translate-x-0.5" />
              </button>

              {/* Cover Letter */}
              <button
                onClick={() => setCurrentView('cover-letter')}
                className="w-full text-left p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 hover:bg-amber-50/70 dark:hover:bg-amber-950/40 border border-slate-200/60 dark:border-slate-800 hover:border-amber-300 transition-all duration-200 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold">
                    <FileSignature className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400">
                      Lettre de Motivation Manuscrite
                    </div>
                    <div className="text-[10px] text-slate-400">Signature réelle & Export PDF A4</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 transition transform group-hover:translate-x-0.5" />
              </button>

              {/* Social Networks */}
              <button
                onClick={() => setCurrentView('social')}
                className="w-full text-left p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 hover:bg-blue-50/70 dark:hover:bg-blue-950/40 border border-slate-200/60 dark:border-slate-800 hover:border-blue-300 transition-all duration-200 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      Personal Branding Afrique
                    </div>
                    <div className="text-[10px] text-slate-400">LinkedIn, TikTok & Groupes Pro</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition transform group-hover:translate-x-0.5" />
              </button>

              {/* Offline IndexedDB */}
              <button
                onClick={() => setCurrentView('offline')}
                className="w-full text-left p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 hover:bg-purple-50/70 dark:hover:bg-purple-950/40 border border-slate-200/60 dark:border-slate-800 hover:border-purple-300 transition-all duration-200 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold">
                    <HardDrive className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400">
                      Gestionnaire Hors-Ligne & Cache
                    </div>
                    <div className="text-[10px] text-slate-400">IndexedDB & Sauvegardes</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 transition transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
