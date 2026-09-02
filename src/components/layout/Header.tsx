import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import {
  Moon,
  Sun,
  Sparkles,
  Database,
  HelpCircle,
  Activity,
  Wifi,
  Download,
  WifiOff,
  User as UserIcon,
  LogOut,
  MapPin,
} from 'lucide-react';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const {
    currentView,
    setCurrentView,
    isDarkMode,
    toggleDarkMode,
    cacheStats,
    setIsOnboardingOpen,
    setIsProfileModalOpen,
    setIsObservabilityOpen,
    networkStatus,
    isLowDataMode,
    isPwaInstallable,
    promptPwaInstall,
    addToast,
  } = useApp();

  const handleLogout = async () => {
    await logout();
    addToast({
      type: 'info',
      title: 'Session déconnectée',
      message: 'Vous avez été déconnecté en toute sécurité.',
    });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-indigo-100/90 dark:border-slate-800 px-3 sm:px-6 pt-safe transition-colors shadow-xs">
      <div className="h-14 sm:h-16 flex items-center justify-between">
        {/* Left: Brand / Active Context */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setCurrentView(currentView === 'welcome' ? 'dashboard' : 'welcome')}
            className="flex items-center gap-2 sm:gap-2.5 text-left group cursor-pointer"
            title="Cliquez pour basculer entre le Tableau de bord et le Guide explicatif"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl sm:rounded-2xl bg-linear-to-br from-indigo-600 via-indigo-700 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 ring-2 ring-indigo-500/20 group-hover:scale-105 transition">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-extrabold text-sm sm:text-lg tracking-tight text-slate-900 dark:text-white font-display group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                  CareerCoach <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">IA</span>
                </span>
                <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/90 dark:border-indigo-800 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Espace Professionnel Sécurisé
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Right: Network, Observability, Dark Mode, Profile & Logout */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* PWA Install / Download Button */}
          <button
            id="btn-header-pwa-install"
            onClick={promptPwaInstall}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/25 hover:shadow-indigo-600/40 transition active:scale-95 cursor-pointer"
            title="Installer CareerCoach IA comme application sur votre téléphone ou ordinateur (PWA)"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Installer l'App</span>
            <span className="sm:hidden font-semibold">App</span>
          </button>

          {/* Network & Low-Data Indicator */}
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-medium border transition ${
              !networkStatus.isOnline
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                : isLowDataMode
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
            title={
              !networkStatus.isOnline
                ? 'Mode Hors-Ligne actif'
                : `Réseau ${networkStatus.effectiveType.toUpperCase()} ${
                    isLowDataMode ? '(Mode Éco Data actif)' : ''
                  }`
            }
          >
            {!networkStatus.isOnline ? (
              <>
                <WifiOff className="w-3 h-3 text-rose-500" />
                <span className="font-semibold hidden xs:inline">Hors-ligne</span>
              </>
            ) : (
              <>
                <Wifi className="w-3 h-3 text-emerald-500" />
                <span className="uppercase font-semibold">{networkStatus.effectiveType}</span>
                {isLowDataMode && <span className="hidden md:inline text-[10px] text-amber-600 font-bold">ÉCO</span>}
              </>
            )}
          </div>

          {/* Observability Trigger (hidden on mobile, in mobile drawer) */}
          <button
            onClick={() => setIsObservabilityOpen(true)}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800/80 transition"
            title="Tableau de bord de performance et observabilité IA"
          >
            <Activity className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden lg:inline">Observabilité</span>
          </button>

          {/* Cache Performance Metric (desktop only) */}
          <div
            className="hidden xl:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 text-xs font-medium"
            title={`Cache Redis actif (${cacheStats.hitRate}% requêtes servies)`}
          >
            <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Cache: {cacheStats.hitRate}%</span>
          </div>

          {/* Help / Tour (hidden on mobile, in drawer) */}
          <button
            onClick={() => setIsOnboardingOpen(true)}
            className="hidden sm:flex p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Guide de prise en main"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Dark/Light Toggle */}
          <button
            onClick={toggleDarkMode}
            className="flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition text-xs font-medium"
            title={isDarkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}
            aria-label={isDarkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}
          >
            {isDarkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Clair</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-600" />
                <span className="hidden sm:inline">Sombre</span>
              </>
            )}
          </button>

          {/* Logged-in User Profile Card & Trigger */}
          {user && (
            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                onClick={() => setIsProfileModalOpen(true)}
                className="flex items-center gap-1.5 p-1 sm:p-1.5 sm:pl-2 sm:pr-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 transition border border-slate-200 dark:border-slate-700"
                title="Voir et modifier mon profil sécurisé"
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden md:block">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 max-w-[130px] truncate">
                    {user.name}
                  </div>
                  {user.city && (
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5 text-indigo-500" />
                      <span>{user.city}</span>
                    </div>
                  )}
                </div>
              </button>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="p-1.5 sm:p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-slate-200 dark:border-slate-700 transition"
                title="Se déconnecter de la session"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
