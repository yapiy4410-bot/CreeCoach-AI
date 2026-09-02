import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider, useApp } from './context/AppContext';
import { AuthGate } from './components/auth/AuthGate';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { DashboardView } from './components/dashboard/DashboardView';
import { CVAnalyzerView } from './components/cv/CVAnalyzerView';
import { InterviewSimulatorView } from './components/interview/InterviewSimulatorView';
import { SocialOptimizerView } from './components/social/SocialOptimizerView';
import { JobMatchView } from './components/match/JobMatchView';
import { CoverLetterView } from './components/cover-letter/CoverLetterView';
import { OfflineStorageView } from './components/offline/OfflineStorageView';
import { WelcomeLandingView } from './components/welcome/WelcomeLandingView';
import { ToastContainer } from './components/common/ToastContainer';
import { OnboardingModal } from './components/modals/OnboardingModal';
import { ProfileModal } from './components/modals/ProfileModal';
import { ObservabilityModal } from './components/common/ObservabilityModal';
import { InstallPwaModal } from './components/common/InstallPwaModal';

const AppContent: React.FC = () => {
  const { currentView } = useApp();
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-xs text-slate-400 font-medium">Vérification de la session sécurisée...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <>
        <AuthGate />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-50 via-indigo-50/30 to-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors selection:bg-indigo-500 selection:text-white relative overflow-x-hidden">
      {/* Luminous Ambient Light Accents */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none -z-10 animate-float-slow" />
      <div className="fixed top-1/3 right-10 w-[30rem] h-[30rem] bg-sky-300/15 rounded-full blur-3xl pointer-events-none -z-10 animate-float-reverse" />
      <div className="fixed bottom-10 left-10 w-80 h-80 bg-purple-300/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow" />

      {/* Top Application Header */}
      <Header />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto relative z-0">
        {/* Desktop Navigation Sidebar */}
        <Sidebar />

        {/* Dynamic View Area */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 pb-28 md:pb-8 min-w-0 max-w-5xl overflow-y-auto">
          {currentView === 'welcome' && <WelcomeLandingView />}
          {currentView === 'dashboard' && <DashboardView />}
          {currentView === 'cv' && <CVAnalyzerView />}
          {currentView === 'interview' && <InterviewSimulatorView />}
          {currentView === 'social' && <SocialOptimizerView />}
          {currentView === 'match' && <JobMatchView />}
          {currentView === 'cover-letter' && <CoverLetterView />}
          {currentView === 'offline' && <OfflineStorageView />}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav />

      {/* Global Notifications & Modals */}
      <ToastContainer />
      <OnboardingModal />
      <ProfileModal />
      <ObservabilityModal />
      <InstallPwaModal />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
