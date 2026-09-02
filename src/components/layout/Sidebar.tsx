import React from 'react';
import { useApp, AppView } from '../../context/AppContext';
import {
  LayoutDashboard,
  FileText,
  Mic,
  Share2,
  Target,
  FileSignature,
  Award,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Cpu,
  HardDrive,
  Compass,
  Home,
  Download,
  Smartphone,
} from 'lucide-react';

interface NavItem {
  id: AppView;
  label: string;
  badge?: string;
  icon: React.ElementType;
  description: string;
}

export const Sidebar: React.FC = () => {
  const { currentView, setCurrentView, cvs, promptPwaInstall, setIsPwaModalOpen } = useApp();

  const navItems: NavItem[] = [
    {
      id: 'welcome',
      label: 'Accueil & Guide IA',
      badge: 'Guide',
      icon: Compass,
      description: 'Découvrir le fonctionnement',
    },
    {
      id: 'dashboard',
      label: 'Tableau de Bord',
      icon: LayoutDashboard,
      description: "Vue d'ensemble & Progression",
    },
    {
      id: 'cv',
      label: 'Analyse & Correction CV',
      badge: cvs.length > 0 ? `${cvs.length}` : 'IA',
      icon: FileText,
      description: 'Scores ATS & Reformulations',
    },
    {
      id: 'interview',
      label: "Simulateur d'Entretien",
      badge: 'STAR',
      icon: Mic,
      description: 'Questions dynamiques & Feedback',
    },
    {
      id: 'cover-letter',
      label: 'Lettre de Motivation IA',
      icon: FileSignature,
      description: 'Sur-mesure & Export PDF',
    },
    {
      id: 'match',
      label: "Score de Correspondance",
      badge: '% Match',
      icon: Target,
      description: 'CV vs Offre d’emploi',
    },
    {
      id: 'social',
      label: 'Visibilité & Réseaux Pro',
      badge: 'LinkedIn/TT/FB',
      icon: Share2,
      description: 'LinkedIn, TikTok, Facebook',
    },
    {
      id: 'offline',
      label: 'Stockage Hors-Ligne',
      badge: 'IndexedDB',
      icon: HardDrive,
      description: 'Documents & Cache local',
    },
  ];

  return (
    <aside className="w-64 shrink-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-r border-indigo-100/80 dark:border-slate-800 flex flex-col justify-between hidden md:flex h-[calc(100vh-4rem)] sticky top-16 transition-colors shadow-xs">
      <div className="p-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-2 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center justify-between">
          <span>Studios & Modules</span>
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-2xl text-left transition-all duration-200 group ${
                isActive
                  ? 'bg-linear-to-r from-indigo-50 via-indigo-50/80 to-purple-50/50 dark:from-indigo-950/60 dark:to-slate-900 text-indigo-900 dark:text-indigo-200 font-bold border border-indigo-200/90 dark:border-indigo-800/80 shadow-xs ring-2 ring-indigo-500/10'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50/80 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-200 shrink-0 ${
                    isActive
                      ? 'bg-linear-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/30 scale-105'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:bg-indigo-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{item.label}</div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                    {item.description}
                  </div>
                </div>
              </div>

              {item.badge && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-tight shrink-0 transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-indigo-100 group-hover:text-indigo-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom PWA Download & Market Focus */}
      <div className="p-3 border-t border-indigo-50 dark:border-slate-800 space-y-2.5">
        {/* PWA Download Banner Button */}
        <button
          id="btn-sidebar-pwa-install"
          onClick={() => {
            promptPwaInstall();
          }}
          className="w-full p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200/80 dark:border-indigo-800/80 text-left transition group cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition shrink-0">
              <Download className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-indigo-900 dark:text-indigo-200">
                  Télécharger en PWA
                </span>
                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 dark:bg-emerald-900/80 text-emerald-700 dark:text-emerald-300">
                  App
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                Mobile, Tablette & PC
              </p>
            </div>
          </div>
        </button>

        {/* Pro Badge */}
        <div className="p-3 rounded-2xl bg-linear-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white relative overflow-hidden shadow-md shadow-indigo-600/20">
          <div className="relative z-10 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-200">
              <Award className="w-4 h-4 text-amber-300" />
              <span>Calibrage Afrique RH</span>
            </div>
            <p className="text-[10px] text-indigo-100/90 leading-relaxed">
              Normes SYSCOHADA, codes RH locaux & intégration FinTech.
            </p>
          </div>
          <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-white/10 rounded-full blur-xl" />
        </div>
      </div>
    </aside>
  );
};
