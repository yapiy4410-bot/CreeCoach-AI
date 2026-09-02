import React, { useState } from 'react';
import { useApp, AppView } from '../../context/AppContext';
import {
  LayoutDashboard,
  FileText,
  Mic,
  Share2,
  Target,
  FileSignature,
  HardDrive,
  Compass,
  Grid,
  X,
  Sparkles,
  Download,
  Moon,
  Sun,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavItem {
  id: AppView;
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  badge?: string;
  description: string;
}

export const MobileNav: React.FC = () => {
  const { currentView, setCurrentView, cvs, isPwaInstallable, promptPwaInstall, isDarkMode, toggleDarkMode, setIsProfileModalOpen, setIsOnboardingOpen } = useApp();
  const { user } = useAuth();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const mainItems: NavItem[] = [
    { id: 'dashboard', label: 'Tableau de bord', shortLabel: 'Tableau', icon: LayoutDashboard, description: 'Vue d’ensemble' },
    { id: 'cv', label: 'Analyse CV & Salaires', shortLabel: 'CV & Salaire', icon: FileText, badge: cvs.length > 0 ? `${cvs.length}` : 'IA', description: 'Scores ATS & Baromètre' },
    { id: 'interview', label: 'Simulateur Entretien', shortLabel: 'Entretien', icon: Mic, badge: 'STAR', description: 'Questions RH & Évaluation' },
    { id: 'cover-letter', label: 'Lettre de Motivation', shortLabel: 'Lettre', icon: FileSignature, description: 'Sur-mesure & Export A4' },
    { id: 'match', label: 'Match CV vs Offre', shortLabel: 'Match Job', icon: Target, description: 'Score de correspondance' },
  ];

  const secondaryItems: NavItem[] = [
    { id: 'welcome', label: 'Guide & Accueil', shortLabel: 'Guide', icon: Compass, description: 'Visite guidée et conseils' },
    { id: 'social', label: 'Visibilité & Réseaux', shortLabel: 'Réseaux Pro', icon: Share2, badge: 'LinkedIn/TT', description: 'Posts & Optimisation profil' },
    { id: 'offline', label: 'Stockage Hors-Ligne', shortLabel: 'Stockage', icon: HardDrive, description: 'IndexedDB & Documents' },
  ];

  const allItems = [...mainItems, ...secondaryItems];

  const handleSelectView = (view: AppView) => {
    setCurrentView(view);
    setIsDrawerOpen(false);
  };

  return (
    <>
      {/* Mobile Bottom Quick Sheet Modal */}
      {isDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-200">
          {/* Backdrop click to dismiss */}
          <div className="flex-1" onClick={() => setIsDrawerOpen(false)} />
          
          <div className="w-full bg-white dark:bg-slate-900 rounded-t-3xl border-t border-slate-200 dark:border-slate-800 shadow-2xl p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] animate-in slide-in-from-bottom-6 duration-200 max-h-[85vh] overflow-y-auto">
            {/* Drawer handle */}
            <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4" />
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  <Grid className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Tous les Modules & Studios</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Navigation rapide sur mobile</p>
                </div>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Grid of all modules */}
            <div className="grid grid-cols-2 gap-2.5 mb-5">
              {allItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectView(item.id)}
                    className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition ${
                      isActive
                        ? 'bg-linear-to-r from-indigo-50 to-violet-50 dark:from-indigo-950/60 dark:to-purple-950/40 border-indigo-300 dark:border-indigo-700 ring-2 ring-indigo-500/20'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 shadow-2xs'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-bold truncate ${isActive ? 'text-indigo-900 dark:text-indigo-200' : 'text-slate-800 dark:text-slate-200'}`}>
                          {item.shortLabel}
                        </span>
                        {item.badge && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick Actions Bar inside Mobile Drawer */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <button
                onClick={() => {
                  setIsDrawerOpen(false);
                  setIsProfileModalOpen(true);
                }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Mon Profil</span>
              </button>

              <button
                onClick={toggleDarkMode}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-slate-600" />}
                <span>{isDarkMode ? 'Clair' : 'Sombre'}</span>
              </button>

              {isPwaInstallable && (
                <button
                  onClick={() => {
                    setIsDrawerOpen(false);
                    promptPwaInstall();
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-indigo-600 text-xs font-semibold text-white shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Installer App</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Persistent Bottom Navigation Bar on Mobile (Android & iOS) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200/90 dark:border-slate-800 px-1 pt-1.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] shadow-lg transition-colors"
        aria-label="Navigation principale mobile"
      >
        <div className="flex items-center justify-around max-w-md mx-auto">
          {mainItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`relative flex flex-col items-center justify-center min-w-[54px] min-h-[46px] py-1 px-1 rounded-xl transition active-press cursor-pointer ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
                title={item.label}
              >
                {/* Active indicator bubble background */}
                {isActive && (
                  <span className="absolute inset-0 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl -z-10 border border-indigo-100 dark:border-indigo-900/50" />
                )}

                <div className="relative">
                  <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
                  {item.badge && (
                    <span className="absolute -top-1 -right-2 px-1 py-0.2 rounded-full text-[8px] font-black bg-indigo-600 text-white shadow-2xs">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight line-clamp-1 font-medium">{item.shortLabel}</span>
              </button>
            );
          })}

          {/* "More / Studios" Drawer Toggle Button */}
          <button
            onClick={() => setIsDrawerOpen(true)}
            className={`relative flex flex-col items-center justify-center min-w-[54px] min-h-[46px] py-1 px-1 rounded-xl transition active-press cursor-pointer ${
              secondaryItems.some(i => i.id === currentView)
                ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="Tous les modules et outils"
          >
            {secondaryItems.some(i => i.id === currentView) && (
              <span className="absolute inset-0 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl -z-10 border border-indigo-100 dark:border-indigo-900/50" />
            )}
            <div className="relative">
              <Grid className="w-5 h-5 stroke-[1.8px]" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-indigo-500 ring-2 ring-white dark:ring-slate-900" />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight font-medium">Modules</span>
          </button>
        </div>
      </nav>
    </>
  );
};

