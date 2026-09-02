import React, { useEffect, useState } from 'react';
import { Sparkles, CheckCircle2, Loader2, Database, ShieldCheck, Zap } from 'lucide-react';

interface LoadingStepsProps {
  title?: string;
  steps: string[];
  currentStepIndex: number;
}

export const LoadingSteps: React.FC<LoadingStepsProps> = ({
  title = "Analyse Intelligente en cours...",
  steps,
  currentStepIndex,
}) => {
  const [pulseText, setPulseText] = useState("Calibrage sur le marché de l'emploi africain...");

  useEffect(() => {
    const texts = [
      "Vérification des standards ATS & Cabinets RH...",
      "Alignement avec les référentiels de compétences locaux...",
      "Génération des suggestions à fort impact chiffré...",
      "Mise en cache instantanée SHA-256...",
    ];
    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % texts.length;
      setPulseText(texts[idx]);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-xl mx-auto p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-6">
      <div className="relative inline-flex items-center justify-center">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center border border-indigo-200 dark:border-indigo-800 animate-ai-pulse">
          <Sparkles className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900 animate-ping" />
      </div>

      <div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
        <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium h-5 transition-all duration-300">
          {pulseText}
        </p>
      </div>

      <div className="space-y-3 text-left pt-2">
        {steps.map((step, idx) => {
          const isDone = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          return (
            <div
              key={idx}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 ${
                isCurrent
                  ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/80'
                  : isDone
                  ? 'bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                  : 'opacity-40 text-slate-400 dark:text-slate-600'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : isCurrent ? (
                <Loader2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-spin shrink-0" />
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-700 shrink-0" />
              )}
              <span className={`text-sm font-medium ${isCurrent ? 'text-indigo-950 dark:text-indigo-200 font-semibold' : ''}`}>
                {step}
              </span>
            </div>
          );
        })}
      </div>

      <div className="pt-2 flex items-center justify-center gap-4 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80">
        <span className="flex items-center gap-1">
          <Database className="w-3.5 h-3.5 text-slate-400" /> Cache SHA-256 actif
        </span>
        <span>•</span>
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Données sécurisées
        </span>
      </div>
    </div>
  );
};
