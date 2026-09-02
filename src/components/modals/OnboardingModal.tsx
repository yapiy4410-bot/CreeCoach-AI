import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  FileText,
  Mic,
  Share2,
  Target,
  FileSignature,
  CheckCircle2,
  ArrowRight,
  X,
  Award
} from 'lucide-react';

export const OnboardingModal: React.FC = () => {
  const { isOnboardingOpen, setIsOnboardingOpen, setCurrentView } = useApp();
  const [step, setStep] = useState<number>(0);

  if (!isOnboardingOpen) return null;

  const slides = [
    {
      title: "Bienvenue sur CareerCoach IA",
      subtitle: "Le 1er coach de carrière IA calibré pour l'Afrique francophone",
      description:
        "Conçu spécifiquement pour répondre aux exigences des recruteurs, cabinets RH et multinationales en Côte d'Ivoire, Sénégal, Cameroun et dans toute la zone UEMOA/CEMAC.",
      icon: Award,
      badge: "Standards RH Locaux",
    },
    {
      title: "Analyse de CV & Reformulation ATS",
      subtitle: "Augmentez votre taux de conversion en entretien",
      description:
        "Détectez immédiatement les points faibles, remplacez les verbes passifs par des verbes d'action puissants, chiffrez vos résultats et exportez un CV au format PDF exécutif.",
      icon: FileText,
      badge: "Diagnostic Chiffré",
    },
    {
      title: "Simulateur d'Entretien STAR",
      subtitle: "Préparez vos réponses avec des mises en situation réalistes",
      description:
        "Répondez par écrit ou à la voix. L'IA évalue votre structure STAR (Situation, Tâche, Action, Résultat), votre concision et vous propose la réponse modèle parfaite.",
      icon: Mic,
      badge: "Entraînement Vocal",
    },
    {
      title: "Visibilité & Match Score Emploi",
      subtitle: "LinkedIn, TikTok, Facebook & Lettre IA",
      description:
        "Optimisez vos profils sociaux avec les hashtags locaux les plus recherchés, calculez votre Match Score avant de postuler et générez une lettre de motivation sur-mesure.",
      icon: Target,
      badge: "Multi-Canaux",
    },
  ];

  const currentSlide = slides[step];
  const Icon = currentSlide.icon;

  const handleClose = () => {
    localStorage.setItem('careercoach_onboarded', 'true');
    setIsOnboardingOpen(false);
  };

  const handleNext = () => {
    if (step < slides.length - 1) {
      setStep((prev) => prev + 1);
    } else {
      handleClose();
      setCurrentView('cv');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden relative">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition z-10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-8 space-y-6 text-center">
          <div className="relative inline-flex items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-md">
              <Icon className="w-8 h-8" />
            </div>
            <span className="absolute -bottom-2 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-600 text-white shadow-xs">
              {currentSlide.badge}
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white font-display">
              {currentSlide.title}
            </h2>
            <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {currentSlide.subtitle}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
              {currentSlide.description}
            </p>
          </div>

          {/* Dots Indicator */}
          <div className="flex items-center justify-center gap-1.5 pt-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setStep(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  step === idx ? 'w-6 bg-indigo-600' : 'w-2 bg-slate-200 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={handleClose}
              className="text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition"
            >
              Passer l'introduction
            </button>
            <button
              onClick={handleNext}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition flex items-center gap-2"
            >
              <span>{step === slides.length - 1 ? 'Commencer' : 'Suivant'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
