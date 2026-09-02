import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { LoadingSteps } from '../common/LoadingSteps';
import { SAMPLE_PROFILES } from '../../data/samples';
import {
  Target,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Building,
  HelpCircle,
  Briefcase,
  ArrowRight,
  TrendingUp,
  Award,
  Zap
} from 'lucide-react';
import { JobMatchResult } from '../../types';
import { firestoreService } from '../../services/firestoreService';

export const JobMatchView: React.FC = () => {
  const { user } = useAuth();
  const { activeCV, addToast, recordTestResult } = useApp();

  const [jobTitle, setJobTitle] = useState<string>('Développeur Full-Stack Web & Mobile');
  const [companyName, setCompanyName] = useState<string>('Julaya Africa');
  const [jobOfferText, setJobOfferText] = useState<string>(SAMPLE_PROFILES[0].sampleJobOffer.text);
  const [cvText, setCvText] = useState<string>(activeCV?.rawText || SAMPLE_PROFILES[0].cvText);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [matchResult, setMatchResult] = useState<JobMatchResult | null>(null);

  const handleAnalyzeMatch = async () => {
    if (!jobOfferText.trim() || !cvText.trim()) {
      addToast({
        type: 'warning',
        title: 'Champs requis',
        message: 'Veuillez renseigner le texte du CV et l\'offre d\'emploi à comparer.',
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const res = await api.analyzeJobMatch({
        cvText,
        jobOfferText,
        jobTitle,
        companyName,
      });

      setMatchResult(res.match);
      if (user?.id) {
        await firestoreService.saveJobMatch(user.id, res.match);
      }

      // Automatically register test results into Dashboard Summary and Daily Performance Tracking!
      await recordTestResult({
        type: 'match',
        score: res.match.overallMatchScore,
        title: `Match Offre : ${jobTitle} (${companyName || 'Cible'})`,
        details: {
          matchedSkills: res.match.matchedSkills,
          missingSkills: res.match.missingSkills,
        },
      });

      addToast({
        type: 'success',
        title: 'Score calculé',
        message: `Taux de correspondance : ${res.match.overallMatchScore}% ! Enregistré sur votre tableau de bord.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message || 'Impossible de calculer le score de correspondance.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display">
              Score d'Adéquation CV vs Offre d'Emploi
            </h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Matching ATS & Compétences
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Mesurez exactement vos chances de décrocher un entretien pour une offre spécifique avant de postuler.
          </p>
        </div>
      </div>

      {isAnalyzing ? (
        <LoadingSteps
          title="Calcul de la correspondance en cours..."
          steps={[
            "Extraction des exigences techniques et managériales de l'offre",
            "Croisement avec les expériences et formations de votre CV",
            "Identification des points forts et des lacunes clés",
            "Génération des questions d'entretien spécifiques au recruteur",
          ]}
          currentStepIndex={1}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Job Offer & CV Inputs (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 text-xs">
              <span className="font-bold text-slate-900 dark:text-white block">
                Offre d'Emploi Cible
              </span>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">Poste</label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">Entreprise</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-slate-500 font-medium">Texte de l'annonce</label>
                  <span className="text-[10px] text-slate-400">{jobOfferText.length} car.</span>
                </div>
                <textarea
                  value={jobOfferText}
                  onChange={(e) => setJobOfferText(e.target.value)}
                  rows={8}
                  placeholder="Collez ici l'intégralité de l'offre d'emploi..."
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500/50 resize-none leading-relaxed"
                />
              </div>

              {/* Sample job offerings */}
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Charger une offre d'exemple :
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {SAMPLE_PROFILES.map((sample) => (
                    <button
                      key={sample.id}
                      onClick={() => {
                        setJobTitle(sample.sampleJobOffer.title);
                        setCompanyName(sample.sampleJobOffer.company);
                        setJobOfferText(sample.sampleJobOffer.text);
                        setCvText(sample.cvText);
                        addToast({
                          type: 'info',
                          title: 'Offre chargée',
                          message: `${sample.sampleJobOffer.title} - ${sample.sampleJobOffer.company}`,
                        });
                      }}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-[10px] font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 truncate transition text-center"
                    >
                      {sample.sampleJobOffer.company}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleAnalyzeMatch}
                disabled={isAnalyzing || !jobOfferText.trim()}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition flex items-center justify-center gap-2"
              >
                <Target className="w-4 h-4" />
                <span>Calculer le Score de Correspondance</span>
              </button>
            </div>
          </div>

          {/* Right Column: Match Analysis (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {matchResult ? (
              <div className="space-y-4">
                {/* Score Banner */}
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        {matchResult.companyName}
                      </span>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        {matchResult.jobTitle}
                      </h2>
                    </div>

                    <div className="text-right">
                      <div className="text-3xl sm:text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 font-display">
                        {matchResult.overallMatchScore}%
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold">Taux de Match ATS</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 leading-relaxed">
                    <strong>Points Forts Clés pour l'Offre :</strong> {matchResult.keyStrengthsForOffer?.join(' • ')}
                  </p>
                </div>

                {/* Matched vs Missing Skills */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Compétences Clés Validées ({matchResult.matchedSkills.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {matchResult.matchedSkills.map((sk, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-medium border border-emerald-200 dark:border-emerald-800">
                          ✓ {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      Compétences Manquantes / À Renforcer ({matchResult.missingSkills.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {matchResult.missingSkills.map((sk, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-medium border border-amber-200 dark:border-amber-900/60">
                          + {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Anticipated Interview Questions */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 text-xs">
                  <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-indigo-600" />
                    Questions d'Entretien Anticipées pour cette Offre
                  </span>
                  <div className="space-y-2">
                    {matchResult.interviewAnticipationQuestions?.map((q, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="text-slate-800 dark:text-slate-200 font-medium">
                          {q}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2 text-xs">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-emerald-500" />
                    Points d'Action Immédiats pour Maximiser les Chances
                  </span>
                  <ul className="space-y-1 text-slate-600 dark:text-slate-400 pl-2">
                    {matchResult.immediateActionPoints?.map((rec, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-emerald-500 font-bold">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
                <Target className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Prêt à mesurer votre correspondance</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Collez une offre d'emploi et découvrez instantanément votre pourcentage de compatibilité avec les exigences du recruteur.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
